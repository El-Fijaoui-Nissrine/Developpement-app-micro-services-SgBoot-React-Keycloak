import React, { createContext, useState, useContext, useEffect } from 'react';
import keycloak from '../keycloak';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initKeycloak();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initKeycloak = async () => {
    try {
      const authenticated = await keycloak.init({
        onLoad: 'login-required',
        silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
        pkceMethod: 'S256',
        checkLoginIframe: false
      });

      console.log('Keycloak initialized. Authenticated:', authenticated);
      setAuthenticated(authenticated);

      if (authenticated) {
        await loadUserProfile();

        // Rafraîchir le token automatiquement toutes les minutes
        setInterval(() => {
          keycloak.updateToken(30).then((refreshed) => {
            if (refreshed) {
              console.log('Token refreshed');
            }
          }).catch(() => {
            console.error('Failed to refresh token');
            keycloak.login();
          });
        }, 60000);
      }
    } catch (error) {
      console.error('Failed to initialize Keycloak', error);
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

 const loadUserProfile = async () => {
   try {
     const profile = await keycloak.loadUserProfile();

     console.log('Token parsed:', keycloak.tokenParsed);

     setUser({
       id: keycloak.subject,
       username: keycloak.tokenParsed.preferred_username,
       email: profile.email || keycloak.tokenParsed.email,
       firstName: profile.firstName || keycloak.tokenParsed.given_name,
       lastName: profile.lastName || keycloak.tokenParsed.family_name
     });

     let userRoles = [];
     if (keycloak.tokenParsed?.roles) {
       userRoles = keycloak.tokenParsed.roles;
     } else if (keycloak.tokenParsed?.realm_access?.roles) {
       userRoles = keycloak.tokenParsed.realm_access.roles;
     }

     console.log('User roles extracted:', userRoles);
     setRoles(userRoles);

   } catch (error) {
     // ✅ L'erreur /account est normale si le endpoint n'est pas configuré
     console.warn('Could not load full user profile, using token claims');

     // Fallback sur les informations du token
     setUser({
       id: keycloak.subject,
       username: keycloak.tokenParsed?.preferred_username || 'Unknown',
       email: keycloak.tokenParsed?.email || '',
       firstName: keycloak.tokenParsed?.given_name || '',
       lastName: keycloak.tokenParsed?.family_name || ''
     });

     let userRoles = [];
     if (keycloak.tokenParsed?.roles) {
       userRoles = keycloak.tokenParsed.roles;
     } else if (keycloak.tokenParsed?.realm_access?.roles) {
       userRoles = keycloak.tokenParsed.realm_access.roles;
     }

     console.log('User roles (fallback):', userRoles);
     setRoles(userRoles);
   }
 };

  const login = () => {
    keycloak.login();
  };

  const logout = () => {
    keycloak.logout({
      redirectUri: window.location.origin
    });
  };

  const hasRole = (role) => {
    return roles.includes(role);
  };

  const isAdmin = () => {
    return hasRole('ADMIN');
  };

  const isClient = () => {
    return hasRole('CLIENT');
  };

  const value = {
    authenticated,
    user,
    roles,
    loading,
    login,
    logout,
    hasRole,
    isAdmin,
    isClient,
    token: keycloak.token,
    keycloak // Exposer l'instance keycloak pour un accès direct si besoin
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};