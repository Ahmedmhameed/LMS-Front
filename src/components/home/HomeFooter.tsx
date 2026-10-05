import React from 'react';
import { Link } from 'react-router-dom';

export const HomeFooter: React.FC = () => {
  return (
    <footer className="bg-lp-surface border-t border-lp-border py-12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded bg-lp-text text-lp-canvas font-bold text-xs flex items-center justify-center">
                m
              </div>
              <span className="font-bold tracking-tight text-lp-text">
                LMS
                <span className="text-lp-ai ms-1 text-[10px] px-1.5 py-0.5 rounded bg-lp-ai-soft font-medium">
                  AI
                </span>
              </span>
            </div>
            <p className="text-sm text-lp-muted">
              Learning management made simple.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-sm mb-4">Product</h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="#features"
                  className="text-sm text-lp-muted hover:text-lp-text transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary rounded px-1 -mx-1"
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  className="text-sm text-lp-muted hover:text-lp-text transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary rounded px-1 -mx-1"
                >
                  How it works
                </a>
              </li>
              <li>
                <a
                  href="#roles"
                  className="text-sm text-lp-muted hover:text-lp-text transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary rounded px-1 -mx-1"
                >
                  Roles
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm mb-4">Account</h4>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/login"
                  className="text-sm text-lp-muted hover:text-lp-text transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary rounded px-1 -mx-1"
                >
                  Log in
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="text-sm text-lp-muted hover:text-lp-text transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary rounded px-1 -mx-1"
                >
                  Get started
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-lp-border pt-8">
          <p className="text-sm text-lp-muted">
            © 2026 LMS AI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
