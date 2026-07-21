import React from 'react';
import PropTypes from 'prop-types';

export default function FreshPressHeader({ title, subtitle, headingId }) {
  return (
    <header className="mb-10 px-4 transition-colors duration-300">
      <span className="inline-block py-1.5 px-4 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-black tracking-widest uppercase mb-4 shadow-sm dark:shadow-none border border-indigo-100 dark:border-indigo-500/20 transition-colors">
        Curated Feed
      </span>
      <h1
        id={headingId}
        className="text-4xl md:text-5xl font-black text-slate-800 dark:text-white tracking-tight mb-4 transition-colors"
      >
        {title}
      </h1>
      <p className="text-lg text-slate-500 dark:text-slate-400 font-medium transition-colors max-w-2xl">
        {subtitle}
      </p>
    </header>
  );
}

FreshPressHeader.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  headingId: PropTypes.string,
};