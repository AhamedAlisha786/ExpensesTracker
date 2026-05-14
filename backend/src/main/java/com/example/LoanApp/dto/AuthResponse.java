package com.example.LoanApp.dto;

public class AuthResponse {
	private String token;    // JWT access token
    private String name;     // user's display name (for UI greeting)
    private String email;
    private Long   userId;
    
    public void setToken(String token) {
		this.token = token;
	}
    public String getToken() {
		return token;
	}
	
	public void setName(String name) {
		this.name = name;
	}
	public String getName() {
		return name;
	}
	
	public void setEmail(String email) {
		this.email = email;
	}
	public String getEmail() {
		return email;
	}
	
	public void setUserId(Long userId) {
		this.userId = userId;
	}
	public Long getUserId() {
		return userId;
	}
}
