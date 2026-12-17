package in.arthshakti.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@SpringBootTest
@ActiveProfiles("dev")
@AutoConfigureMockMvc
class H2ConsoleDevProfileTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("H2 Console is permitted only under explicit dev profile")
    void h2ConsolePermittedInDevProfile() throws Exception {
        int status = mockMvc.perform(get("/h2-console/login.do"))
                .andReturn()
                .getResponse()
                .getStatus();

        assertThat(status).isNotIn(401, 403);
    }
}
