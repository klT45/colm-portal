package com.research.portal.document;

import com.research.portal.common.FileDownloadUtil;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DocumentAccessTest {
    @Autowired MockMvc mvc;
    @MockitoBean DocService service;

    @Test
    void publicControllersExposeReadOperationsOnly() throws Exception {
        FileDownloadUtil files = mock(FileDownloadUtil.class);
        MockMvc publicRoutes = MockMvcBuilders.standaloneSetup(
                new DocController(service, files), new SoftwareController(service, files)).build();
        for (String path : List.of("/api/docs", "/api/software")) {
            publicRoutes.perform(post(path)).andExpect(status().isMethodNotAllowed());
            publicRoutes.perform(put(path + "/1")).andExpect(status().isMethodNotAllowed());
            publicRoutes.perform(delete(path + "/1")).andExpect(status().isMethodNotAllowed());
            mvc.perform(get(path)).andExpect(status().isOk());
        }
    }

    @Test
    @WithMockUser(roles = "USER")
    void ordinaryUsersCannotManageDocumentsOrSoftware() throws Exception {
        for (String path : List.of("/api/admin/docs", "/api/admin/docs/software")) {
            mvc.perform(post(path)).andExpect(status().isForbidden());
            mvc.perform(put(path + "/1")).andExpect(status().isForbidden());
            mvc.perform(delete(path + "/1")).andExpect(status().isForbidden());
        }
        verifyNoInteractions(service);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminWritesRemainAvailable() throws Exception {
        for (String path : List.of("/api/admin/docs", "/api/admin/docs/software")) {
            mvc.perform(post(path).contentType("application/json").content("{}")).andExpect(status().isOk());
            mvc.perform(put(path + "/1").contentType("application/json").content("{}")).andExpect(status().isOk());
            mvc.perform(delete(path + "/1")).andExpect(status().isOk());
        }
    }
}
