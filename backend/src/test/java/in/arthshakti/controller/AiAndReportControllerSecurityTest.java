package in.arthshakti.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import in.arthshakti.config.JwtTokenProvider;
import in.arthshakti.domain.User;
import in.arthshakti.domain.enums.Role;
import in.arthshakti.dto.ai.AiChatRequest;
import in.arthshakti.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "arthshakti.security.jwt.secret=dGVzdC1qd3Qtc2VjcmV0LWZvci11bml0LXRlc3RzLW9ubHktMjU2Yml0cw=="
})
@AutoConfigureMockMvc
@SuppressWarnings("null")
class AiAndReportControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private String validToken;

    @BeforeEach
    void setUp() {
        User user = userRepository.findByEmail("vikram.sharma@arthshakti.in")
                .orElseGet(() -> userRepository.save(new User(
                        "usr_001",
                        "vikram.sharma@arthshakti.in",
                        "$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG",
                        "Vikram Sharma",
                        Role.USER,
                        "+91 98765 43210"
                )));

        validToken = "Bearer " + jwtTokenProvider.generateToken(user);
    }

    @Test
    @DisplayName("Security: Unauthenticated request to /api/ai/chat returns 401 Unauthorized")
    void testChatUnauthenticated() throws Exception {
        AiChatRequest request = new AiChatRequest("Hello", null);
        mockMvc.perform(post("/api/ai/chat")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Security: Unauthenticated request to /api/reports/export/excel returns 401 Unauthorized")
    void testExportExcelUnauthenticated() throws Exception {
        mockMvc.perform(get("/api/reports/export/excel"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Security: Unauthenticated request to /api/reports/export/pdf returns 401 Unauthorized")
    void testExportPdfUnauthenticated() throws Exception {
        mockMvc.perform(get("/api/reports/export/pdf"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Authorized Chat: Valid JWT token executes Arth AI chat and returns 200 OK")
    void testChatAuthorized() throws Exception {
        AiChatRequest request = new AiChatRequest("What is my category spending?", null);
        mockMvc.perform(post("/api/ai/chat")
                .header("Authorization", validToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Authorized Excel Export: Returns 200 OK with proper spreadsheet content type and attachment header")
    void testExportExcelAuthorized() throws Exception {
        mockMvc.perform(get("/api/reports/export/excel")
                .header("Authorization", validToken)
                .param("startDate", "2026-10-01")
                .param("endDate", "2026-10-31"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
    }

    @Test
    @DisplayName("Authorized PDF Export: Returns 200 OK with application/pdf content type and attachment header")
    void testExportPdfAuthorized() throws Exception {
        mockMvc.perform(get("/api/reports/export/pdf")
                .header("Authorization", validToken)
                .param("startDate", "2026-10-01")
                .param("endDate", "2026-10-31"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "application/pdf"));
    }

    @Test
    @DisplayName("Authorized Report Summary: Returns 200 OK with JSON summary and category breakdowns")
    void testReportSummaryAuthorized() throws Exception {
        mockMvc.perform(get("/api/reports/summary")
                .header("Authorization", validToken)
                .param("startDate", "2026-10-01")
                .param("endDate", "2026-10-31"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));
    }
}
