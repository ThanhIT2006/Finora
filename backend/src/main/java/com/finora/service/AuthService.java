package com.finora.service;

import com.finora.dto.LoginRequest;
import com.finora.dto.LoginResponseData;

public interface AuthService {

    LoginResponseData login(LoginRequest request);
}
