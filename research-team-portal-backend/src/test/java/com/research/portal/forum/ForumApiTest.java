package com.research.portal.forum;

import com.research.portal.user.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.jdbc.Sql;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ForumApiTest {
    private static final String URL = "/api/internal/forum/feedbacks";
    @Autowired MockMvc mvc;
    @Autowired UserService users;

    @Test
    @Transactional
    @Sql(statements = """
            insert into users (id, username, email, password_hash, deleted_id) values
            (701,'author','author@example.org','unused',0), (702,'removed','removed@example.org','unused',702);
            """)
    void authorLookupExcludesDeletedAccounts() {
        assertThat(users.getUsernames(Set.of(701L, 702L))).hasSize(1).containsEntry(701L, "author");
        assertThat(users.getUsernames(Set.of())).isEmpty();
        assertThat(users.requireEmail(701L)).isEqualTo("author@example.org");
        assertThatThrownBy(() -> users.requireEmail(702L)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> users.requireEmail(null)).hasMessage("Login required.");
    }

    @Test
    @WithMockUser(roles = "INTERNAL")
    void rejectsBlankFeedbackAndDisallowsAdminActions() throws Exception {
        mvc.perform(post(URL).contentType(APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.success").value(false));
        mvc.perform(get(URL + "/all")).andExpect(status().isForbidden());
        mvc.perform(put(URL + "/1/reply").contentType(APPLICATION_JSON).content("{}"))
                .andExpect(status().isForbidden());
    }
}
