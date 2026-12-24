package com.research.portal.document;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;

@Component
public class FileDownloadUtil {

    @Value("${file.download.base-path:..}")
    private String basePath;

    @Value("${app.media.upload-dir:./storage/uploads}")
    private String mediaUploadDir;

    public Resource getFileAsResource(String downloadUrl) throws MalformedURLException {
        if (!StringUtils.hasText(downloadUrl)) {
            return null;
        }

        String cleanPath = downloadUrl.replace("..", "").replace("\\", "/");
        Path filePath;
        if (cleanPath.startsWith("/uploads/")) {
            String relativeUploadPath = cleanPath.substring("/uploads/".length());
            filePath = Paths.get(mediaUploadDir, relativeUploadPath).toAbsolutePath().normalize();
        } else {
            filePath = Paths.get(basePath, cleanPath).toAbsolutePath().normalize();
        }

        Resource resource = new UrlResource(filePath.toUri());
        if (resource.exists() && resource.isReadable()) {
            return resource;
        }
        return null;
    }

    public String getBasePath() {
        return basePath;
    }

    public String getContentType(String filename) {
        if (filename == null) {
            return "application/octet-stream";
        }

        String extension = filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
        switch (extension) {
            case "pdf":
                return "application/pdf";
            case "ppt":
                return "application/vnd.ms-powerpoint";
            case "pptx":
                return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
            case "doc":
                return "application/msword";
            case "docx":
                return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            case "xls":
                return "application/vnd.ms-excel";
            case "xlsx":
                return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            case "zip":
                return "application/zip";
            case "tar":
                return "application/x-tar";
            case "gz":
                return "application/gzip";
            case "exe":
                return "application/x-msdownload";
            case "nc":
                return "application/x-netcdf";
            default:
                return "application/octet-stream";
        }
    }
}
