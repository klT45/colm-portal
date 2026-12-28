package com.research.portal.training;

import com.research.portal.training.repo.TrainingCourseRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.jdbc.Sql;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TrainingCourseQueryIntegrationTest {
    @Autowired TrainingCourseRepository courses;

    @Test
    @Sql(statements = {
            "create table t_curriculum (c_id bigint primary key, c_name varchar(200))",
            "insert into t_curriculum values (1, 'CoLM'), (2, null), (3, 'Other')"
    })
    @Sql(statements = "drop table t_curriculum", executionPhase = Sql.ExecutionPhase.AFTER_TEST_METHOD)
    void projectsOnlyRequestedCourseNamesIncludingNulls() {
        assertThat(courses.namesById(Set.of())).isEmpty();
        assertThat(courses.namesById(Set.of(1L, 2L, 4L))).hasSize(2).containsEntry(1L, "CoLM").containsEntry(2L, null);
    }
}
