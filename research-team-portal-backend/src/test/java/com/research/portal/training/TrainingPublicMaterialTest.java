package com.research.portal.training;

import com.research.portal.common.FileDownloadUtil;
import com.research.portal.training.dto.TrainingFileDownload;
import com.research.portal.training.dto.TrainingMaterialDto;
import com.research.portal.training.entity.TrainingMaterialEntity;
import com.research.portal.training.repo.TrainingAssignmentSubmissionRepository;
import com.research.portal.training.repo.TrainingCourseRepository;
import com.research.portal.training.repo.TrainingMaterialRepository;
import com.research.portal.training.repo.TrainingRegistrationRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.ResponseEntity;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

class TrainingPublicMaterialTest {
    private final TrainingMaterialRepository materials = mock(TrainingMaterialRepository.class);
    private final TrainingCourseRepository courses = mock(TrainingCourseRepository.class);
    private final TrainingRegistrationRepository registrations = mock(TrainingRegistrationRepository.class);
    private final FileDownloadUtil fileDownloadUtil = mock(FileDownloadUtil.class);
    private final TrainingCourseWorkspaceService service = new TrainingCourseWorkspaceService(
            mock(TrainingCourseService.class), courses, registrations, materials,
            mock(TrainingAssignmentSubmissionRepository.class), mock(TrainingPrivateFileStorage.class), fileDownloadUtil);

    @TempDir
    Path tempDir;

    @Test
    void publicListHidesStoragePathAndFillsRealFileSize() throws IOException {
        Path file = tempDir.resolve("guide.pdf");
        byte[] bytes = "%PDF-12345".getBytes(StandardCharsets.UTF_8);
        Files.write(file, bytes);
        TrainingMaterialEntity entity = material(5L, "guide.pdf");
        when(materials.findAllByOrderByUploadTimeDescIdDesc()).thenReturn(List.of(entity));
        when(courses.namesById(Set.of(1L))).thenReturn(Map.of(1L, "CoLM 培训"));
        when(fileDownloadUtil.getFileAsResource("guide.pdf")).thenReturn(new UrlResource(file.toUri()));

        List<TrainingMaterialDto> result = service.listPublicMaterials();

        assertThat(result).hasSize(1);
        TrainingMaterialDto dto = result.get(0);
        assertThat(dto.getCourseName()).isEqualTo("CoLM 培训");
        assertThat(dto.getPath()).isNull();
        assertThat(dto.getDownloadUrl()).isEqualTo("/training/materials/5/download");
        assertThat(dto.getFileSize()).isEqualTo((long) bytes.length);
        assertThat(dto.getFormat()).isEqualTo("PDF");
    }

    @Test
    void publicDownloadSkipsRegistrationCheckAndSupportsInlinePreview() throws Exception {
        Path file = tempDir.resolve("guide.pdf");
        Files.write(file, "%PDF".getBytes(StandardCharsets.UTF_8));
        when(materials.findById(5L)).thenReturn(Optional.of(material(5L, "guide.pdf")));
        when(fileDownloadUtil.getFileAsResource("guide.pdf")).thenReturn(new UrlResource(file.toUri()));
        when(fileDownloadUtil.getContentType("guide.pdf")).thenReturn("application/pdf");

        TrainingFileDownload download = service.downloadPublicMaterial(5L);
        ResponseEntity<Resource> response = TrainingCourseWorkspaceController.download(download, true);

        verifyNoInteractions(registrations);
        assertThat(response.getStatusCode().value()).isEqualTo(200);
        assertThat(response.getHeaders().getFirst(HttpHeaders.CONTENT_DISPOSITION)).startsWith("inline");
        assertThat(response.getHeaders().getContentLength()).isEqualTo(4L);
        assertThat(TrainingCourseWorkspaceController.download(download, false).getHeaders()
                .getFirst(HttpHeaders.CONTENT_DISPOSITION)).startsWith("attachment");
    }

    @Test
    void missingMaterialOrFileIsHandled() {
        when(materials.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.downloadPublicMaterial(99L))
                .isInstanceOf(IllegalArgumentException.class);

        TrainingFileDownload missing = new TrainingFileDownload(null, "a.pdf", "application/pdf", 0L);
        assertThat(TrainingCourseWorkspaceController.download(missing, true).getStatusCode().value()).isEqualTo(404);
    }

    private TrainingMaterialEntity material(Long id, String path) {
        TrainingMaterialEntity entity = new TrainingMaterialEntity();
        try {
            var field = TrainingMaterialEntity.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(entity, id);
        } catch (ReflectiveOperationException ex) {
            throw new IllegalStateException(ex);
        }
        entity.setCourseId(1L);
        entity.setFilePath(path);
        return entity;
    }
}
