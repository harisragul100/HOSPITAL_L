package com.example.His_backend.admin.dto;

import jakarta.validation.constraints.NotNull;

public record SetActiveRequest(@NotNull(message = "active is required") Boolean active) {
}
