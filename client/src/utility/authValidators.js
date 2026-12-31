const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_REGEX = /^[a-z0-9._-]+$/

export function validateLoginForm({loginValue = '', password = ''} = {}){
    const errors = {}
    const trimmedLogin = loginValue.trim()
    
    if (!trimmedLogin) {
        errors.loginValue = 'Please enter your email or username'
    } else if (trimmedLogin.length > 255) {
        errors.loginValue = 'Email or username must be at most 255 characters long'
    }

    if (!password) {
        errors.password = 'Password is required'
    } else if (password.length > 128) {
        errors.password = 'Password must be at most 128 characters long'
    }

    return errors

}

export function buildLoginPayload({loginValue = '', password = ''} = {}){
    const normalized = loginValue.trim().toLowerCase()

    if (normalized.includes('@')) {
        return { email: normalized, password }
    }

    return { username: normalized, password }
}

export function validateRegisterFrom({
    name = '',
    username = '',
    email = '',
    password = '',
    phone = '',
} = {}){
    const errors = {}
    const trimmedName = name.trim()
    const trimmedUsername = username.trim().toLowerCase()
    const trimmedEmail = email.trim().toLowerCase()
    const trimmedPhone = phone.trim()

    if (!trimmedName) {
        errors.name = 'Name is required'
    } else if (trimmedName.length < 3) {
        errors.name = 'Name must be at least 3 characters long'
    } else if (trimmedName.length > 100) {
        errors.name = 'Name must be at most 100 characters long'
    }

    if (!trimmedUsername) {
        errors.username = 'Username is required'
    } else if (trimmedUsername.length < 3) {
        errors.username = 'Username must be at least 3 characters long'
    } else if (trimmedUsername.length > 50) {
        errors.username = 'Username must be at most 50 characters long'
    } else if (!USERNAME_REGEX.test(trimmedUsername)) {
        errors.username = 'Username may only contain lowercase letters, numbers, dots, underscores, and hyphens'
    }

    if (!trimmedEmail) {
        errors.email = 'Email is required'
    } else if (trimmedEmail.length > 255) {
        errors.email = 'Email must be at most 255 characters long'
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
        errors.email = 'Please provide a valid email address'
    }

    if (!password) {
        errors.password = 'Password is required'
    } else if (password.length < 8) {
        errors.password = 'Password must be at least 8 characters long'
    } else if (password.length > 128) {
        errors.password = 'Password must be at most 128 characters long'
    }

    if (trimmedPhone && (trimmedPhone.length < 10 || trimmedPhone.length > 10)) {
        errors.phone = 'Phone number must be 10 characters'
    }

    return errors
}

export function mapApiValidationErrors(details){
   if (!Array.isArray(details)) {
        return {}
    }

    const fieldErrors = {}
    for (const item of details) {
        if (item?.field && item?.message && !fieldErrors[item.field]) {
            fieldErrors[item.field] = item.message
        }
    }

    return fieldErrors
}