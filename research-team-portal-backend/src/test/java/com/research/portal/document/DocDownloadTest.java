package com.research.portal.document;

import com.research.portal.common.FileDownloadUtil;
import com.research.portal.document.dto.DocDto;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class DocDownloadTest {
    private final DocService docService = mock(DocService.class);
    private final FileDownloadUtil fileDownloadUtil = mock(FileDownloadUtil.class);
    private final DocController controller = new DocController(docService, fileDownloadUtil);

    @TempDir
    Path tempDir;

    @Test
    void chineseFilenameUsesRfc5987DispositionHeader() throws Exception {
        Path file = tempDir.resolve("guide.pdf");
        Files.write(file, "%PDF-123".getBytes(StandardCharsets.UTF_8));
        DocDto doc = new DocDto();
        doc.setDownloadUrl("data/wendang/atmosphy/尺度分析与基本方程组的简化20121216.pdf");
        when(docService.getDocById(1)).thenReturn(doc);
        when(fileDownloadUtil.getFileAsResource(doc.getDownloadUrl())).thenReturn(new UrlResource(file.toUri()));
        when(fileDownloadUtil.getContentType("尺度分析与基本方程组的简化20121216.pdf")).thenReturn("application/pdf");

        ResponseEntity<Resource> response = controller.downloadDoc(1);

        assertThat(response.getStatusCode().value()).isEqualTo(200);
        String disposition = response.getHeaders().getFirst(HttpHeaders.CONTENT_DISPOSITION);
        assertThat(disposition).startsWith("attachment");
        assertThat(disposition).contains("filename*=UTF-8''");
        assertThat(disposition.chars().max().orElse(0)).isLessThan(128);
        assertThat(response.getHeaders().getContentType().toString()).isEqualTo("application/pdf");
    }

    @Test
    void missingResourceReturnsNotFound() throws Exception {
        DocDto doc = new DocDto();
        doc.setDownloadUrl("data/wendang/missing.pdf");
        when(docService.getDocById(2)).thenReturn(doc);
        when(fileDownloadUtil.getFileAsResource(doc.getDownloadUrl())).thenReturn(null);

        assertThat(controller.downloadDoc(2).getStatusCode().value()).isEqualTo(404);
    }
}
