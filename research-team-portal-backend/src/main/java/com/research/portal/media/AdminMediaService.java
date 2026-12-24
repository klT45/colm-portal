package com.research.portal.media;

import com.research.portal.media.dto.MediaUploadResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class AdminMediaService {
    private static final Set<String> ALLOWED_IMAGE_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp", "gif");
    private static final Set<String> ALLOWED_FILE_EXTENSIONS = Set.of(
            "pdf", "ppt", "pptx", "doc", "docx", "xls", "xlsx", "zip", "rar", "7z",
            "tar", "gz", "exe", "msi", "nc", "csv", "txt", "json"
    );

    @Value("${app.media.upload-dir:./storage/uploads}")
    private String mediaUploadDir;

    public MediaUploadResponse uploadImage(MultipartFile file, String pageKey) throws IOException {
        return upload(file, pageKey, "page-content", ALLOWED_IMAGE_EXTENSIONS, "Only jpg, jpeg, png, webp, and gif images are supported.");
    }

    public MediaUploadResponse uploadFile(MultipartFile file, String scope) throws IOException {
        return upload(file, scope, "files", ALLOWED_FILE_EXTENSIONS, "Unsupported file type.");
    }

    private MediaUploadResponse upload(
            MultipartFile file,
            String scope,
            String category,
            Set<String> allowedExtensions,
            String invalidMessage
    ) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Upload file is required.");
        }

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename() == null ? "" : file.getOriginalFilename());
        String extension = StringUtils.getFilenameExtension(originalFilename);
        String normalizedExtension = extension == null ? "" : extension.toLowerCase(Locale.ROOT);

        if (!allowedExtensions.contains(normalizedExtension)) {
            throw new IllegalArgumentException(invalidMessage);
        }

        String safeScope = sanitizeFolderName(scope);
        String storedFilename = UUID.randomUUID() + "." + normalizedExtension;

        Path rootDir = Paths.get(mediaUploadDir).toAbsolutePath().normalize();
        Path targetDir = rootDir.resolve(Paths.get(category, safeScope)).normalize();
        Files.createDirectories(targetDir);

        Path targetFile = targetDir.resolve(storedFilename).normalize();
        if (!targetFile.startsWith(rootDir)) {
            throw new IllegalArgumentException("Invalid upload path.");
        }

        Files.copy(file.getInputStream(), targetFile, StandardCopyOption.REPLACE_EXISTING);

        String relativePath = "/uploads/" + category + "/" + safeScope + "/" + storedFilename;
        return new MediaUploadResponse(relativePath, relativePath, originalFilename, file.getSize(), normalizedExtension);
    }

    private String sanitizeFolderName(String raw) {
        if (!StringUtils.hasText(raw)) {
            return "misc";
        }
        String normalized = raw.trim().toLowerCase().replaceAll("[^a-z0-9-_]+", "-");
        return normalized.isBlank() ? "misc" : normalized;
    }
}
