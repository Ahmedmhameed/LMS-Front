import React from 'react';
import { Link } from 'react-router-dom';

export const HomeCTA: React.FC = () => {
  return (
    <section className="py-16 md:py-24 max-w-7xl mx-auto px-5 sm:px-8 border-t border-lp-border">
      <div className="bg-lp-surface border border-lp-border rounded-2xl p-10 md:p-16 text-center max-w-4xl mx-auto shadow-sm">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          Bring your course into one place
        </h2>
        <p className="text-lg text-lp-muted mb-8 max-w-xl mx-auto">
          Everything you need to make learning and teaching easier.
        </p>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 w-full">
          <Link
            to="/register"
            className="bg-lp-primary text-lp-on-primary hover:bg-lp-primary-hover px-8 py-3 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 w-full sm:w-auto text-center flex items-center justify-center min-h-[44px]"
          >
            Get started
          </Link>
          <Link
            to="/login"
            className="border border-lp-border-strong bg-lp-surface text-lp-text hover:bg-lp-surface-2 px-8 py-3 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 w-full sm:w-auto text-center flex items-center justify-center min-h-[44px]"
          >
            Log in
          </Link>
        </div>
      </div>
    </section>
  );
};
