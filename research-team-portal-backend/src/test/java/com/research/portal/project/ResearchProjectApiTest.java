package com.research.portal.project;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.jdbc.Sql;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ResearchProjectApiTest {
    private static final String URL = "/api/admin/research-projects";
    @Autowired MockMvc mvc;

    @Test
    @WithMockUser(roles = "ADMIN")
    @Sql(statements = """
            create table research_project (id int auto_increment primary key, project_name varchar(500) not null,
                role varchar(50) not null, funding_agency varchar(200), start_year int not null, end_year int,
                description text, is_deleted boolean, create_time timestamp, update_time timestamp);
            """)
    @Sql(statements = "drop table research_project", executionPhase = Sql.ExecutionPhase.AFTER_TEST_METHOD)
    void omittedEndYearIsPreservedAndExplicitNullReopensProject() throws Exception {
        mvc.perform(post(URL).contentType(APPLICATION_JSON).content("""
                {"projectName":"CoLM","role":"PI","startYear":2023,"endYear":2025}
                """)).andExpect(status().isOk()).andExpect(jsonPath("$.data.id").value(1));
        mvc.perform(put(URL + "/1").contentType(APPLICATION_JSON).content("{\"role\":\"Co-PI\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.endYear").value(2025));
        mvc.perform(put(URL + "/1").contentType(APPLICATION_JSON).content("{\"endYear\":null}"))
                .andExpect(status().isOk());
        mvc.perform(get(URL + "/1")).andExpect(status().isOk()).andExpect(jsonPath("$.data.endYear").doesNotExist())
                .andExpect(jsonPath("$.data.role").value("Co-PI"));
        mvc.perform(delete(URL + "/1")).andExpect(status().isOk());
        mvc.perform(get(URL)).andExpect(status().isOk()).andExpect(jsonPath("$.data").isEmpty());
    }

    @Test
    @WithMockUser(roles = "INTERNAL")
    void onlyAdminsCanManageProjects() throws Exception {
        mvc.perform(post(URL).contentType(APPLICATION_JSON).content("{}")).andExpect(status().isForbidden());
        mvc.perform(put(URL + "/1").contentType(APPLICATION_JSON).content("{}")).andExpect(status().isForbidden());
        mvc.perform(delete(URL + "/1")).andExpect(status().isForbidden());
    }
}
