
document.addEventListener('DOMContentLoaded', function () {
    // Window control buttons
    const minimizeBtn = document.getElementById('minimizeBtn');
    const maximizeBtn = document.getElementById('maximizeBtn');
    const closeBtn = document.getElementById('closeBtn');

    minimizeBtn.addEventListener('click', () => {
        if (window.electronAPI) {
            window.electronAPI.send('minimize-main-window');
        }
    });

    maximizeBtn.addEventListener('click', () => {
        if (window.electronAPI) {
            window.electronAPI.send('maximize-main-window');
        }
    });

    closeBtn.addEventListener('click', () => {
        if (window.electronAPI) {
            window.electronAPI.send('close-main-window');
        }
    });

    // Form elements
    const authForm = document.getElementById('authForm');
    const usernameInput = document.getElementById('username');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const termsCheckbox = document.getElementById('terms');
    const termsGroup = document.getElementById('termsGroup');

    const successMessage = document.getElementById('successMessage');
    const formTitle = document.getElementById('formTitle');
    const formSubtitle = document.getElementById('formSubtitle');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const toggleLink = document.getElementById('toggleLink');
    const toggleText = document.getElementById('toggleText');
    const togglePassword = document.getElementById('togglePassword');

    let isLoginMode = true;
    let errorTimeout;

    updateFormMode();

    togglePassword.addEventListener('click', function () {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        this.classList.toggle('fa-eye');
        this.classList.toggle('fa-eye-slash');
    });

    toggleLink.addEventListener('click', function (e) {
        e.preventDefault();
        isLoginMode = !isLoginMode;
        updateFormMode();
    });

    function updateFormMode() {
        if (isLoginMode) {
            formTitle.textContent = 'Welcome Back';
            formSubtitle.textContent = 'Please log in to your account to continue.';
            btnText.textContent = 'Log in';
            toggleText.textContent = "Don't have an account?";
            toggleLink.textContent = 'Sign up';
            passwordInput.setAttribute('autocomplete', 'current-password');
        } else {
            formTitle.textContent = 'Create Account';
            formSubtitle.textContent = 'Please fill in your information to create an account.';
            btnText.textContent = 'Sign up';
            toggleText.textContent = 'Already have an account?';
            toggleLink.textContent = 'Log in';
            passwordInput.setAttribute('autocomplete', 'new-password');
        }

        document.querySelectorAll('.signup-only').forEach(el => {
            el.style.display = isLoginMode ? 'none' : 'block';
        });
        document.querySelectorAll('.login-only').forEach(el => {
            el.style.display = isLoginMode ? 'block' : 'none';
        });

        // Clear errors and reset button state on mode switch
        clearErrors();
        submitBtn.classList.remove('loading', 'success');
        submitBtn.disabled = false;
    }

    function setButtonLoading(loading) {
        if (loading) {
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;
        } else {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    }

    function setButtonSuccess() {
        submitBtn.classList.remove('loading');
        submitBtn.classList.add('success');
        btnText.textContent = 'Success!';
    }

    function clearErrors() {
        document.querySelectorAll('input').forEach(el => el.classList.remove('error'));
        termsGroup.classList.remove('error');
        successMessage.style.display = 'none';

        if (errorTimeout) clearTimeout(errorTimeout);
    }

    function triggerError(element) {
        // Remove first to reset animation if clicked multiple times
        element.classList.remove('error');
        // Force reflow to restart animation
        void element.offsetWidth;
        element.classList.add('error');
    }

    authForm.addEventListener('submit', function (e) {
        e.preventDefault();

        if (errorTimeout) clearTimeout(errorTimeout);

        let isValid = true;
        const errorsToTrigger = [];

        // Validate Username
        if (usernameInput.value.trim() === '') {
            errorsToTrigger.push(usernameInput);
            isValid = false;
        }

        if (!isLoginMode) {
            // Validate Name
            if (nameInput.value.trim() === '') {
                errorsToTrigger.push(nameInput);
                isValid = false;
            }
            // Validate Email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(emailInput.value)) {
                errorsToTrigger.push(emailInput);
                isValid = false;
            }
            // Validate Terms
            if (!termsCheckbox.checked) {
                errorsToTrigger.push(termsGroup);
                isValid = false;
            }
        }

        // Validate Password (min 5 chars to allow 'admin')
        if (passwordInput.value.length < 5) {
            errorsToTrigger.push(passwordInput);
            isValid = false;
        }

        // Apply error visual cues
        if (!isValid) {
            errorsToTrigger.forEach(el => triggerError(el));

            // Remove error state after 1 second (Max animation time)
            errorTimeout = setTimeout(() => {
                errorsToTrigger.forEach(el => el.classList.remove('error'));
            }, 1000);
        } else {
            // Check credentials for login mode
            if (isLoginMode) {
                // Accept admin/admin credentials
                if (usernameInput.value.trim() === 'admin' && passwordInput.value === 'admin') {
                    clearErrors();
                    setButtonLoading(true);
                    // Simulate loading then success
                    setTimeout(() => {
                        setButtonSuccess();
                        setTimeout(() => {
                            if (window.electronAPI) {
                                window.electronAPI.send('login-success');
                            }
                        }, 800);
                    }, 1000);
                } else {
                    // Invalid credentials
                    triggerError(usernameInput);
                    triggerError(passwordInput);
                    errorTimeout = setTimeout(() => {
                        usernameInput.classList.remove('error');
                        passwordInput.classList.remove('error');
                    }, 1000);
                }
            } else {
                // Signup mode - go to preference page
                clearErrors();
                setButtonLoading(true);
                // Simulate loading then success
                setTimeout(() => {
                    setButtonSuccess();
                    setTimeout(() => {
                        if (window.electronAPI) {
                            window.electronAPI.send('signup-success');
                        }
                    }, 800);
                }, 1000);
            }
        }
    });

    document.getElementById('forgotPass').addEventListener('click', (e) => e.preventDefault());
    document.getElementById('termsLink').addEventListener('click', (e) => e.preventDefault());
});
