package com.finora.config;

import com.finora.entity.User;
import com.finora.entity.UserRole;
import com.finora.entity.UserStatus;
import com.finora.repository.UserRepository;
import com.finora.util.EmailNormalizer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile("dev")
public class DemoUserInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoUserInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DemoUserProperties demoUserProperties;

    public DemoUserInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            DemoUserProperties demoUserProperties
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.demoUserProperties = demoUserProperties;
    }

    @Override
    @Transactional
    public void run(String... args) {
        String email = EmailNormalizer.normalize(demoUserProperties.getEmail());
        String rawPassword = demoUserProperties.getPassword();
        String fullName = demoUserProperties.getFullName() == null ? "" : demoUserProperties.getFullName().trim();

        if (email.isEmpty() || rawPassword == null || rawPassword.isBlank()) {
            log.debug("Skipping dev demo user initialization: email or password not configured.");
            return;
        }

        if (userRepository.existsByEmailIgnoreCase(email)) {
            log.info("Development demo user already exists ({}).", email);
            return;
        }

        User demoUser = new User();
        demoUser.setFullName(fullName.isEmpty() ? "Finora Demo" : fullName);
        demoUser.setEmail(email);
        demoUser.setPassword(passwordEncoder.encode(rawPassword));
        demoUser.setRole(UserRole.USER);
        demoUser.setStatus(UserStatus.ACTIVE);

        userRepository.save(demoUser);
        log.info("Seeded development demo user ({}) with role {} and status {}.",
                email, UserRole.USER, UserStatus.ACTIVE);
    }
}
