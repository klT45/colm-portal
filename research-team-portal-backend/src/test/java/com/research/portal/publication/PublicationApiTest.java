package com.research.portal.publication;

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
class PublicationApiTest {
    private static final String URL = "/api/admin/publications";
    @Autowired MockMvc mvc;

    @Test
    @WithMockUser(roles = "ADMIN")
    @Sql(statements = """
            create table publications (id int auto_increment primary key, publication_type varchar(100) not null,
                title text not null, authors text, year int, source varchar, url varchar, journal varchar,
                volume varchar, pages varchar, doi varchar, created_at timestamp);
            """)
    @Sql(statements = "drop table publications", executionPhase = Sql.ExecutionPhase.AFTER_TEST_METHOD)
    void acceptsOnlyEditableFieldsAndKeepsOmittedFieldsOnUpdate() throws Exception {
        mvc.perform(post(URL).contentType(APPLICATION_JSON).content("""
                {"id":71,"publicationType":"paper","title":"CoLM","year":2020,"createdAt":"2020-01-01T00:00:00"}
                """))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.createdAt").doesNotExist());
        mvc.perform(put(URL + "/1").contentType(APPLICATION_JSON).content("{\"year\":2024}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.year").value(2024))
                .andExpect(jsonPath("$.data.title").value("CoLM"))
                .andExpect(jsonPath("$.data.publicationType").value("paper"));
        mvc.perform(get(URL + "/71")).andExpect(status().isNotFound()).andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void rejectsMissingCreateFieldsAndBlankUpdates() throws Exception {
        mvc.perform(post(URL).contentType(APPLICATION_JSON).content("{\"title\":\"CoLM\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.success").value(false));
        mvc.perform(put(URL + "/1").contentType(APPLICATION_JSON).content("{\"title\":\"  \"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @WithMockUser(roles = "INTERNAL")
    void onlyAdminsCanWrite() throws Exception {
        mvc.perform(post(URL).contentType(APPLICATION_JSON).content("{}"))
                .andExpect(status().isForbidden());
    }
}
