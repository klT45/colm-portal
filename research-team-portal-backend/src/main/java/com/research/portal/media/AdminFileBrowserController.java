package com.research.portal.media;

import com.research.portal.common.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;

/**
 * 管理端文件目录浏览接口。
 * 只允许浏览白名单根目录，防止路径遍历攻击。
 */
@RestController
@RequestMapping("/api/admin/files")
public class AdminFileBrowserController {

    @Value("${app.media.upload-dir:./storage/uploads}")
    private String mediaUploadDir;

    @Value("${file.download.base-path:..}")
    private String basePath;

    /**
     * 可浏览的根目录白名单（逻辑名 -> 实际路径）。
     * 前端传 rootName 而非原始路径，安全更可控。
     */
    private Map<String, String> allowedRoots() {
        Map<String, String> roots = new LinkedHashMap<>();
        roots.put("uploads", mediaUploadDir);
        roots.put("data/dataset", Paths.get(basePath, "data", "dataset").toString());
        roots.put("data/model", Paths.get(basePath, "data", "model").toString());
        return roots;
    }

    /**
     * 列出所有可浏览的根目录。
     * GET /api/admin/files/roots
     */
    @GetMapping("/roots")
    public ApiResponse<List<FileBrowserRoot>> listRoots() {
        List<FileBrowserRoot> result = new ArrayList<>();
        for (Map.Entry<String, String> entry : allowedRoots().entrySet()) {
            File dir = Paths.get(entry.getValue()).toAbsolutePath().normalize().toFile();
            result.add(new FileBrowserRoot(entry.getKey(), dir.exists() && dir.isDirectory()));
        }
        return ApiResponse.ok(result);
    }

    /**
     * 浏览指定根目录下的子路径。
     * GET /api/admin/files/browse?root=uploads&path=files/datasets
     *
     * @param root 白名单根名称，如 "uploads"、"data/dataset"
     * @param path 根目录下的相对子路径（可选，默认为根目录本身）
     */
    @GetMapping("/browse")
    public ApiResponse<FileBrowserResult> browse(
            @RequestParam String root,
            @RequestParam(required = false, defaultValue = "") String path) {

        // 1. 检查 root 是否合法
        Map<String, String> roots = allowedRoots();
        String rootDir = roots.get(root);
        if (rootDir == null) {
            return ApiResponse.fail("Unknown root: " + root);
        }

        // 2. 解析绝对路径并做遍历攻击防护
        Path rootAbs = Paths.get(rootDir).toAbsolutePath().normalize();
        String cleanPath = path.replace("\\", "/").replace("..", "");
        Path targetAbs = rootAbs.resolve(cleanPath).normalize();

        // 确保目标路径仍在 root 之下
        if (!targetAbs.startsWith(rootAbs)) {
            return ApiResponse.fail("Path is outside the allowed root");
        }

        File targetDir = targetAbs.toFile();
        if (!targetDir.exists()) {
            // 目录不存在时返回空列表（不报错，方便初次使用）
            String displayPath = root + (cleanPath.isEmpty() ? "" : "/" + cleanPath);
            return ApiResponse.ok(new FileBrowserResult(root, cleanPath, displayPath, Collections.emptyList()));
        }
        if (!targetDir.isDirectory()) {
            return ApiResponse.fail("Target path is not a directory");
        }

        // 3. 列出子条目，目录优先，按名称排序
        File[] children = targetDir.listFiles();
        List<FileBrowserEntry> entries = new ArrayList<>();
        if (children != null) {
            Arrays.sort(children, Comparator
                    .comparing((File f) -> f.isFile() ? 1 : 0)   // 目录在前
                    .thenComparing(f -> f.getName().toLowerCase()));
            for (File child : children) {
                String relativePath = buildRelativePath(cleanPath, child.getName());
                // 计算供前端直接写入 downloadUrl 的值
                String downloadUrl = buildDownloadUrl(root, relativePath);
                entries.add(new FileBrowserEntry(
                        child.getName(),
                        relativePath,
                        downloadUrl,
                        child.isDirectory(),
                        child.isFile() ? child.length() : null,
                        child.lastModified()
                ));
            }
        }

        String displayPath = root + (cleanPath.isEmpty() ? "" : "/" + cleanPath);
        return ApiResponse.ok(new FileBrowserResult(root, cleanPath, displayPath, entries));
    }

    // ---- helpers ----

    private String buildRelativePath(String parent, String name) {
        return parent.isEmpty() ? name : parent + "/" + name;
    }

    /**
     * 把 (root, relativePath) 转换为前端 downloadUrl 字段应填写的值。
     *
     * - uploads root  → /uploads/<relativePath>  （FileDownloadUtil 里 /uploads/ 分支）
     * - data/dataset  → <relativePath>            （FileDownloadUtil 里 data/dataset/ 分支处理）
     * - data/model    → <relativePath>
     */
    private String buildDownloadUrl(String root, String relativePath) {
        if ("uploads".equals(root)) {
            return "/uploads/" + relativePath;
        }
        // data/dataset / data/model：直接返回相对路径，Service 层会加 "data/dataset/" 前缀
        return relativePath;
    }

    // ---- inner DTOs ----

    public static class FileBrowserRoot {
        public final String name;
        public final boolean exists;
        public FileBrowserRoot(String name, boolean exists) {
            this.name = name;
            this.exists = exists;
        }
    }

    public static class FileBrowserResult {
        public final String root;
        public final String path;
        public final String displayPath;
        public final List<FileBrowserEntry> entries;
        public FileBrowserResult(String root, String path, String displayPath, List<FileBrowserEntry> entries) {
            this.root = root;
            this.path = path;
            this.displayPath = displayPath;
            this.entries = entries;
        }
    }

    public static class FileBrowserEntry {
        public final String name;
        public final String relativePath;
        public final String downloadUrl;
        public final boolean isDirectory;
        public final Long size;
        public final long lastModified;
        public FileBrowserEntry(String name, String relativePath, String downloadUrl,
                                boolean isDirectory, Long size, long lastModified) {
            this.name = name;
            this.relativePath = relativePath;
            this.downloadUrl = downloadUrl;
            this.isDirectory = isDirectory;
            this.size = size;
            this.lastModified = lastModified;
        }
    }
}
