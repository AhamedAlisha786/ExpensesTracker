package com.example.LoanApp.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.LoanApp.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {
	User findByEmail(String email);
	Boolean existsByEmail(String email);

}