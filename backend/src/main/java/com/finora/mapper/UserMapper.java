package com.finora.mapper;

import com.finora.dto.LoginUserDto;
import com.finora.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public LoginUserDto toLoginUserDto(User user) {
        return new LoginUserDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name()
        );
    }
}
