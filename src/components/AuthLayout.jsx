import React from "react";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="w-full bg-background px-4 pt-12 pb-8 flex flex-col items-center">
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary mb-4">
            <Icon className="w-7 h-7 text-primary-foreground" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
          {subtitle && <p className="text-muted-foreground mt-2">{subtitle}</p>}
        </div>
        <div className="bg-card rounded-2xl shadow-sm border border-border p-6 sm:p-8 flex flex-col" style={{ minHeight: "520px" }}>
          {children}
        </div>
        {footer && (
          <p className="text-center text-sm text-muted-foreground mt-6" style={{ minHeight: "1.25rem" }}>{footer}</p>
        )}
      </div>
    </div>
  );
}