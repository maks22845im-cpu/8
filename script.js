/*jslint browser: true */
/*global fetch */

(function () {
    "use strict";

    var API_URL = "https://formcarry.com/s/I25Y--Q1ip-",
        STORAGE_KEY = "feedbackFormData",
        openBtn = document.getElementById("openModalBtn"),
        closeBtn = document.getElementById("closeModalBtn"),
        modal = document.getElementById("modalOverlay"),
        form = document.getElementById("feedbackForm"),
        fullnameInput = document.getElementById("fullname"),
        emailInput = document.getElementById("email"),
        phoneInput = document.getElementById("phone"),
        orgInput = document.getElementById("organization"),
        messageInput = document.getElementById("message"),
        agreementInput = document.getElementById("agreement"),
        statusEl = document.getElementById("statusMessage"),
        submitBtn = document.getElementById("submitBtn");

    function showModal() {
        clearStatus();
        modal.classList.remove("hidden");
    }

    function closeModal() {
        modal.classList.add("hidden");
    }

    function clearStatus() {
        statusEl.textContent = "";
        statusEl.className = "status-message";
    }

    function saveFormData() {
        var data = {
            fullname: fullnameInput.value,
            email: emailInput.value,
            phone: phoneInput.value,
            organization: orgInput.value,
            message: messageInput.value,
            agreement: agreementInput.checked
        };
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (ignore) {
            return ignore;
        }
    }

    function restoreFormData() {
        var data;
        try {
            data = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (data) {
                fullnameInput.value = data.fullname || "";
                emailInput.value = data.email || "";
                phoneInput.value = data.phone || "";
                orgInput.value = data.organization || "";
                messageInput.value = data.message || "";
                agreementInput.checked = Boolean(data.agreement);
            }
        } catch (ignore) {
            return ignore;
        }
    }

    function clearFormData() {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (ignore) {
            return ignore;
        }
    }

    function showStatus(text, isSuccess) {
        statusEl.textContent = text;
        if (isSuccess) {
            statusEl.className = "status-message success";
        } else {
            statusEl.className = "status-message error";
        }
    }

    function validateForm() {
        var fullname = fullnameInput.value.trim(),
            email = emailInput.value.trim(),
            phone = phoneInput.value.trim(),
            organization = orgInput.value.trim(),
            message = messageInput.value.trim(),
            phoneDigits = phone.replace(/\D/g, ""),
            firstDigit = phoneDigits.charAt(0),
            emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
            nameRegex = /^[A-Za-zА-Яа-яЁё\s-]+$/,
            phoneRegex = /^[0-9+\s()-]+$/;

        if (fullname.length < 3) {
            return {
                ok: false,
                msg: "Введите ФИО (минимум 3 символа).",
                field: fullnameInput
            };
        }
        if (!nameRegex.test(fullname)) {
            return {
                ok: false,
                msg: "ФИО может содержать только буквы, пробелы и дефис.",
                field: fullnameInput
            };
        }
        if (email.length === 0 || !emailRegex.test(email)) {
            return {
                ok: false,
                msg: "Введите корректный Email (например, name@mail.ru).",
                field: emailInput
            };
        }
        if (phone.length === 0 || !phoneRegex.test(phone)) {
            return {
                ok: false,
                msg: "Телефон может содержать только цифры, +, пробелы, скобки и дефис.",
                field: phoneInput
            };
        }
        if (phoneDigits.length !== 11 && phoneDigits.length !== 10) {
            return {
                ok: false,
                msg: "В номере телефона должно быть ровно 10 или 11 цифр.",
                field: phoneInput
            };
        }
        if (phoneDigits.length === 11 && firstDigit !== "7" && firstDigit !== "8") {
            return {
                ok: false,
                msg: "11-значный номер должен начинаться с 7 или 8.",
                field: phoneInput
            };
        }
        if (phoneDigits.length === 10 && firstDigit !== "9") {
            return {
                ok: false,
                msg: "10-значный номер должен начинаться с 9.",
                field: phoneInput
            };
        }
        if (organization.length < 2) {
            return {
                ok: false,
                msg: "Введите название организации (минимум 2 символа).",
                field: orgInput
            };
        }
        if (message.length < 5) {
            return {
                ok: false,
                msg: "Сообщение должно содержать минимум 5 символов.",
                field: messageInput
            };
        }
        if (!agreementInput.checked) {
            return {
                ok: false,
                msg: "Необходимо согласие на обработку персональных данных.",
                field: agreementInput
            };
        }

        return { ok: true };
    }

    function handleOpen() {
        history.pushState({ modalOpen: true }, "", "#feedback");
        showModal();
    }

    function handleClose() {
        if (history.state && history.state.modalOpen) {
            history.back();
        } else {
            closeModal();
        }
    }

    function handleInput() {
        saveFormData();
        clearStatus();
    }

    function handleSubmit(event) {
        var check = validateForm(),
            formData;

        event.preventDefault();

        if (!check.ok) {
            showStatus(check.msg, false);
            check.field.focus();
            return;
        }

        formData = {
            fullname: fullnameInput.value.trim(),
            email: emailInput.value.trim(),
            phone: phoneInput.value.trim(),
            organization: orgInput.value.trim(),
            message: messageInput.value.trim(),
            agreement: agreementInput.checked
        };

        submitBtn.disabled = true;
        showStatus("Отправка данных...", true);

        fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(formData)
        }).then(function (response) {
            if (!response.ok) {
                throw new Error("Ошибка сервера");
            }
            return response.text();
        }).then(function () {
            showStatus("Сообщение успешно отправлено!", true);
            form.reset();
            clearFormData();
            submitBtn.disabled = false;
        }).catch(function (ignore) {
            showStatus("Ошибка при отправке. Попробуйте позже.", false);
            submitBtn.disabled = false;
            return ignore;
        });
    }

    window.addEventListener("popstate", function () {
        closeModal();
    });

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            handleClose();
        }
    });

    openBtn.addEventListener("click", handleOpen);
    closeBtn.addEventListener("click", handleClose);
    form.addEventListener("submit", handleSubmit);

    fullnameInput.addEventListener("input", handleInput);
    emailInput.addEventListener("input", handleInput);
    phoneInput.addEventListener("input", handleInput);
    orgInput.addEventListener("input", handleInput);
    messageInput.addEventListener("input", handleInput);
    agreementInput.addEventListener("change", handleInput);

    restoreFormData();
}());