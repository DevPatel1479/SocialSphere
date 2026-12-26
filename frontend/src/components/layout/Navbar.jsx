import { Globe, LogOut, Moon, Sun } from 'lucide-react';
import { Avatar } from '../common/Avatar.jsx';
import { Button } from '../common/Button.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';

export const Navbar = ({ user, onOpenAuth, onLogout }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <div className="navbar__brand">
          <span className="navbar__logo" aria-hidden="true">
            <Globe size={20} />
          </span>
          <div>
            <h1 className="navbar__title">SocialSphere</h1>
            <span className="navbar__subtitle">Community Feed</span>
          </div>
        </div>

        <div className="navbar__actions">
          <button
            type="button"
            className="btn btn--icon"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <>
              <div className="user-pill" title={`${user.displayName} (@${user.username})`}>
                <Avatar name={user.displayName} color={user.avatarColor} size={30} />
                <span className="user-pill__name">@{user.username}</span>
              </div>
              <button
                type="button"
                className="btn btn--icon"
                onClick={onLogout}
                aria-label="Log out"
                title="Log out"
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <Button variant="primary" size="sm" onClick={() => onOpenAuth('login')}>
              Log In
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
