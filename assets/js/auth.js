// auth.js
function handleSignup(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    
    // In reality, this posts to your backend which creates the base user.
    // For now, we mock saving a temporary user token.
    localStorage.setItem('user', JSON.stringify({ email: email, role: null }));
    
    // Hide auth, show onboarding
    document.getElementById('authWrapper').style.display = 'none';
    const onboarding = document.getElementById('onboardingScreen');
    onboarding.style.display = 'flex';
    onboarding.style.opacity = '0';
    setTimeout(() => {
        onboarding.style.transition = 'opacity 0.6s ease';
        onboarding.style.opacity = '1';
    }, 50);
}

function handleGoogleAuth() {
    localStorage.setItem('user', JSON.stringify({ email: 'googleuser@livera.in', role: null }));
    
    document.getElementById('authWrapper').style.display = 'none';
    const onboarding = document.getElementById('onboardingScreen');
    if (onboarding) {
        onboarding.style.display = 'flex';
        onboarding.style.opacity = '0';
        setTimeout(() => {
            onboarding.style.transition = 'opacity 0.6s ease';
            onboarding.style.opacity = '1';
        }, 50);
    }
}

function selectRole(role) {
    const user = JSON.parse(localStorage.getItem('user')) || { email: '', role: null };
    
    // Save to backend usually
    user.role = role; 
    localStorage.setItem('user', JSON.stringify(user));
    
    routeUser();
}

function routeUser() {
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!user) {
        if(window.location.pathname.indexOf('login.html') === -1) {
            window.location.href = 'login.html';
        }
        return;
    }
    
    if (user.role === 'student') {
        window.location.href = 'explore.html'; // Student Demand Side
    } else if (user.role === 'lister') {
        window.location.href = 'dashboard.html'; // Lister Supply Side
    }
}

// Check role on load for the login page
document.addEventListener('DOMContentLoaded', () => {
    if(window.location.pathname.indexOf('login.html') !== -1) {
        const userStr = localStorage.getItem('user');
        if(userStr) {
            try {
                const user = JSON.parse(userStr);
                if (user && user.role) {
                    routeUser(); // Redirect to their perspective dashboard
                } else if (user && !user.role) {
                    // They signed up but refreshed before picking a role
                    document.getElementById('authWrapper').style.display = 'none';
                    document.getElementById('onboardingScreen').style.display = 'flex';
                }
            }catch(e){}
        }
    }
});
