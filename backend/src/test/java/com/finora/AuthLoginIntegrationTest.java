package com.finora;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.finora.config.DemoUserInitializer;
import com.finora.entity.User;
import com.finora.entity.UserRole;
import com.finora.entity.UserStatus;
import com.finora.repository.UserRepository;
import com.finora.security.JwtService;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles({"dev", "test"})
class AuthLoginIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private DemoUserInitializer demoUserInitializer;

    @BeforeEach
    void ensureCleanState() {
        userRepository.findByEmailIgnoreCase("locked@finora.local").ifPresent(userRepository::delete);
        demoUserInitializer.run();
    }

    @Test
    void demoUserIsSeededOnceWithBcryptPasswordAndNotDuplicatedOnRestart() {
        demoUserInitializer.run();
        demoUserInitializer.run();

        assertThat(userRepository.findAll()
                .stream()
                .filter(u -> "demo@finora.local".equalsIgnoreCase(u.getEmail()))
                .count()).isEqualTo(1L);

        User demo = userRepository.findByEmailIgnoreCase("demo@finora.local").orElseThrow();
        assertThat(demo.getFullName()).isEqualTo("Finora Demo");
        assertThat(demo.getRole()).isEqualTo(UserRole.USER);
        assertThat(demo.getStatus()).isEqualTo(UserStatus.ACTIVE);
        assertThat(demo.getPassword()).startsWith("$2");
        assertThat(demo.getPassword()).isNotEqualTo("Finora@Demo2026!");
        assertThat(passwordEncoder.matches("Finora@Demo2026!", demo.getPassword())).isTrue();
    }

    @Test
    void loginWithDemoCredentialsSucceedsAndIssuesValidJwtWithoutExposingPassword() throws Exception {
        String body = """
                {
                  "email": "demo@finora.local",
                  "password": "Finora@Demo2026!"
                }
                """;

        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Đăng nhập thành công"))
                .andExpect(jsonPath("$.data.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.data.user.fullName").value("Finora Demo"))
                .andExpect(jsonPath("$.data.user.email").value("demo@finora.local"))
                .andExpect(jsonPath("$.data.user.role").value("USER"))
                .andExpect(jsonPath("$.data.user.password").doesNotExist())
                .andReturn();

        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        String token = root.path("data").path("accessToken").asText();
        Long userId = root.path("data").path("user").path("id").asLong();

        assertThat(jwtService.isTokenValid(token, "demo@finora.local")).isTrue();
        Claims claims = jwtService.parseClaims(token);
        assertThat(claims.getSubject()).isEqualTo("demo@finora.local");
        assertThat(claims.get("uid", Number.class).longValue()).isEqualTo(userId);
        assertThat(claims.get("role", String.class)).isEqualTo("USER");
    }

    @Test
    void loginFailsWhenEmailDoesNotExist() throws Exception {
        String body = """
                {
                  "email": "missing@finora.local",
                  "password": "Finora@Demo2026!"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }

    @Test
    void loginFailsWhenPasswordIsWrong() throws Exception {
        String body = """
                {
                  "email": "demo@finora.local",
                  "password": "WrongPassword123!"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }

    @Test
    void loginFailsWhenAccountIsLocked() throws Exception {
        User locked = new User();
        locked.setFullName("Locked User");
        locked.setEmail("locked@finora.local");
        locked.setPassword(passwordEncoder.encode("Locked@2026!"));
        locked.setRole(UserRole.USER);
        locked.setStatus(UserStatus.LOCKED);
        userRepository.save(locked);

        String body = """
                {
                  "email": "locked@finora.local",
                  "password": "Locked@2026!"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("ACCOUNT_LOCKED"));
    }

    @Test
    void loginValidatesInvalidEmailMissingEmailAndMissingPassword() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "email": "not-an-email", "password": "Finora@Demo2026!" }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "email": "", "password": "Finora@Demo2026!" }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "email": "demo@finora.local", "password": "" }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void protectedEndpointRequiresValidJwtAuthentication() throws Exception {
        mockMvc.perform(get("/api/v1/protected-check"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        mockMvc.perform(get("/api/v1/protected-check")
                        .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        String loginBody = """
                {
                  "email": "demo@finora.local",
                  "password": "Finora@Demo2026!"
                }
                """;
        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody))
                .andExpect(status().isOk())
                .andReturn();

        String token = objectMapper.readTree(loginResult.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();

        // With valid JWT, Spring Security authenticates the request (passes 401/403 and reaches MVC -> 404 since endpoint isn't implemented yet)
        mockMvc.perform(get("/api/v1/protected-check")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound());
    }
}
