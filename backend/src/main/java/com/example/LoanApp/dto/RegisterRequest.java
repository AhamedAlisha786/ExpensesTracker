package com.example.LoanApp.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RegisterRequest {
	@NotBlank(message = "Name is required.")
    private String name;

    @NotBlank(message = "Email is required.")
    @Email(message = "Enter a valid email.")
    private String email;

    @NotBlank(message = "Password is required.")
    @Size(min = 6, message = "Min 6 characters.")
    private String password;
    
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
	public void setPassword(String password) {
		this.password = password;
	}
	public String getPassword() {
		return password;
	}
}
