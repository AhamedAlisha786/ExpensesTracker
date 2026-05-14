package com.example.LoanApp.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.LoanApp.entity.Expenses;

public interface ExpenseRepository extends JpaRepository<Expenses, Long> {

	// All expenses for a user, newest first
	List<Expenses> findByUserIdOrderByDateDesc(Long userId);

    // Ownership check — user can only touch their own records
    Optional<Expenses> findByIdAndUserId(Long id, Long userId);

    @Query("SELECT e FROM Expenses e WHERE e.user.id = :userId " +
            "AND e.type = 'expense' " +
            "AND e.date >= :from AND e.date <= :to " +
            "ORDER BY e.date DESC")
     List<Expenses> findExpensesByUserAndDateRange(
             @Param("userId") Long userId,
             @Param("from")   LocalDate from,
             @Param("to")     LocalDate to);
  
}
