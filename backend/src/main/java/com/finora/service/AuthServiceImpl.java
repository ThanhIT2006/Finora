package com.finora.service;

import com.finora.dto.LoginRequest;
import com.finora.dto.LoginResponseData;
import com.finora.entity.User;
import com.finora.entity.UserStatus;
import com.finora.exception.AccountLockedException;
import com.finora.exception.InvalidCredentialsException;
import com.finora.mapper.UserMapper;
import com.finora.repository.UserRepository;
import com.finora.security.JwtService;
import com.finora.util.EmailNormalizer;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthServiceImpl implements AuthService {

    private static final String INVALID_CREDENTIALS_MESSAGE = "Email hoặc mật khẩu không chính xác.";
    private static final String ACCOUNT_LOCKED_MESSAGE = "Tài khoản hiện đang bị khóa hoặc chưa được kích hoạt.";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UserMapper userMapper;

    public AuthServiceImpl(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            UserMapper userMapper
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.userMapper = userMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public LoginResponseData login(LoginRequest request) {
        String normalizedEmail = EmailNormalizer.normalize(request.email());

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new InvalidCredentialsException(INVALID_CREDENTIALS_MESSAGE));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new InvalidCredentialsException(INVALID_CREDENTIALS_MESSAGE);
        }

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AccountLockedException(ACCOUNT_LOCKED_MESSAGE);
        }

        String accessToken = jwtService.generateAccessToken(user);
        return new LoginResponseData(accessToken, "Bearer", userMapper.toLoginUserDto(user));
    }
}
