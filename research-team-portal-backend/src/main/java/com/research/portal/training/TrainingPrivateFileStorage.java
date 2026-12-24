package com.research.portal.training;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Component
public class TrainingPrivateFileStorage {
    private static final String PRIVATE_PREFIX = "private:";
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx",
            "zip", "rar", "7z", "tar", "gz", "txt", "csv", "nc"
    );

    @Value("${app.training.private-upload-dir:./storage/training-private}")
    private String privateUploadDir;

    public StoredFile store(MultipartFile file, String category, Long courseId, Long userId) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Upload file is required.");
        }

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename() == null ? "" : file.getOriginalFilename());
        String extension = StringUtils.getFilenameExtension(originalFilename);
        String normalizedExtension = extension == null ? "" : extension.toLowerCase(Locale.ROOT);
        if (!ALLOWED_EXTENSIONS.contains(normalizedExtension)) {
            throw new IllegalArgumentException("Unsupported file type. Allowed: pdf, Word, PowerPoint, Excel, rar, zip, 7z, tar, gz, txt, csv, nc.");
        }

        String storedFilename = UUID.randomUUID() + "." + normalizedExtension;
        Path root = rootPath();
        Path targetDir = root.resolve(category).resolve(String.valueOf(courseId));
        if (userId != null) {
            targetDir = targetDir.resolve(String.valueOf(userId));
        }
        targetDir = targetDir.normalize();
        if (!targetDir.startsWith(root)) {
            throw new IllegalArgumentException("Invalid upload path.");
        }

        Files.createDirectories(targetDir);
        Path target = targetDir.resolve(storedFilename).normalize();
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        String relativePath = root.relativize(target).toString().replace("\\", "/");
        return new StoredFile(
                PRIVATE_PREFIX + relativePath,
                originalFilename,
                contentType(normalizedExtension),
                file.getSize(),
                normalizedExtension
        );
    }

    public boolean isPrivatePath(String path) {
        return path != null && path.startsWith(PRIVATE_PREFIX);
    }

    public Resource getResource(String storedPath) throws MalformedURLException {
        Path path = resolvePrivatePath(storedPath);
        Resource resource = new UrlResource(path.toUri());
        return resource.exists() && resource.isReadable() ? resource : null;
    }

    public void delete(String storedPath) throws IOException {
        if (!isPrivatePath(storedPath)) {
            return;
        }
        Files.deleteIfExists(resolvePrivatePath(storedPath));
    }

    public String contentType(String extension) {
        return switch (extension == null ? "" : extension.toLowerCase(Locale.ROOT)) {
            case "pdf" -> "application/pdf";
            case "doc" -> "application/msword";
            case "docx" -> "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            case "ppt" -> "application/vnd.ms-powerpoint";
            case "pptx" -> "application/vnd.openxmlformats-officedocument.presentationml.presentation";
            case "xls" -> "application/vnd.ms-excel";
            case "xlsx" -> "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            case "zip" -> "application/zip";
            case "rar" -> "application/vnd.rar";
            case "7z" -> "application/x-7z-compressed";
            case "tar" -> "application/x-tar";
            case "gz" -> "application/gzip";
            case "txt" -> "text/plain";
            case "csv" -> "text/csv";
            case "nc" -> "application/x-netcdf";
            default -> "application/octet-stream";
        };
    }

    private Path resolvePrivatePath(String storedPath) {
        if (!isPrivatePath(storedPath)) {
            throw new IllegalArgumentException("Invalid private file path.");
        }
        String relative = storedPath.substring(PRIVATE_PREFIX.length()).replace("\\", "/");
        Path root = rootPath();
        Path resolved = root.resolve(relative).normalize();
        if (!resolved.startsWith(root)) {
            throw new IllegalArgumentException("Invalid private file path.");
        }
        return resolved;
    }

    private Path rootPath() {
        return Paths.get(privateUploadDir).toAbsolutePath().normalize();
    }

    public record StoredFile(String path, String originalFilename, String contentType, long size, String extension) {
    }
}
