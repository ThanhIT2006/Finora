package com.finora;

import com.finora.config.DemoUserInitializer;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles({"dev", "test"})
@TestPropertySource(properties = {
        "app.jwt.secret=too-short"
})
class InvalidJwtConfigIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private DemoUserInitializer demoUserInitializer;

    @BeforeEach
    void setup() {
        demoUserInitializer.run();
    }

    @Test
    void loginReturnsStandardErrorWhenJwtConfigurationIsInvalid() throws Exception {
        String body = """
                {
                  "email": "demo@finora.local",
                  "password": "Finora@Demo2026!"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("JWT_CONFIGURATION_ERROR"));
    }
}
