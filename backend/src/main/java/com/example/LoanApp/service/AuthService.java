package com.example.LoanApp.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.LoanApp.dto.AuthResponse;
import com.example.LoanApp.dto.LoginRequest;
import com.example.LoanApp.dto.RegisterRequest;
import com.example.LoanApp.entity.User;
import com.example.LoanApp.exceptiom.Emailalreadyexistsexception;
import com.example.LoanApp.repository.UserRepository;
import com.example.LoanApp.security.JwtUtils;

@Service
public class AuthService {
	private final UserRepository        userRepository;
    private final PasswordEncoder       passwordEncoder;
    private final JwtUtils              jwtUtils;
    private final AuthenticationManager authManager;
    private final CustomuserDetails   userDetailsService;
    
    public AuthService(UserRepository userRepository,
					   PasswordEncoder passwordEncoder,
					   JwtUtils jwtUtils,
					   AuthenticationManager authManager,
					   CustomuserDetails userDetailsService) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtUtils = jwtUtils;
		this.authManager = authManager;
		this.userDetailsService = userDetailsService;
	} 
    // ── Register ─────────────────────────────────────────────────────
    public AuthResponse register(RegisterRequest req) {
 
        // 1. Check duplicate email (mirrors frontend "email already in use" error)
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new Emailalreadyexistsexception("Email already in use.");
        }
 
        // 2. Persist new user with BCrypt-hashed password
//        User user = User.builder()
//                .name(req.getName().trim())
//                .email(req.getEmail().trim().toLowerCase())
//                .password(passwordEncoder.encode(req.getPassword()))
//                .build();
        User user = new User();
        user.setName(req.getName().trim());
        user.setEmail(req.getEmail().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        userRepository.save(user);
 
        // 3. Issue JWT straight away so the frontend can optionally auto-login
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtUtils.generateToken(userDetails);
 
//        return AuthResponse.builder()
//                .token(token)
//                .name(user.getName())
//                .email(user.getEmail())
//                .userId(user.getId())
//                .build();
		AuthResponse authResponse = new AuthResponse();
		authResponse.setToken(token);
		authResponse.setName(user.getName());
		authResponse.setEmail(user.getEmail());
		authResponse.setUserId(user.getId());
		return authResponse;
    }
 
    // ── Login ────────────────────────────────────────────────────────
    public AuthResponse login(LoginRequest req) {
 
        // Spring Security will throw BadCredentialsException if wrong
    	Authentication authentication = authManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                req.getEmail().trim().toLowerCase(),
                req.getPassword()
            )
        );
    	System.out.println("Authentication successful for email: " + authentication.isAuthenticated());
 
        User user = userRepository.findByEmail(req.getEmail().trim().toLowerCase());
//        		.orElseThrow(() -> new RuntimeException("User not found."));	
 
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtUtils.generateToken(userDetails);
        
 
//        return AuthResponse.builder()
//                .token(token)
//                .name(user.getName())
//                .email(user.getEmail())
//                .userId(user.getId())
//                .build();
        		AuthResponse authResponse = new AuthResponse();
        		authResponse.setToken(token);
        		authResponse.setName(user.getName());
        		authResponse.setEmail(user.getEmail());
        		authResponse.setUserId(user.getId());
        		return authResponse;
    }

}
