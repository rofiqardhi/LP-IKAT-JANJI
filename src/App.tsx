/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './components/LandingPage';
import { Login } from './components/dashboard/Login';
import { Onboarding } from './components/Onboarding';
import { Dashboard } from './components/dashboard/Dashboard';
import { EditInvitation } from './components/dashboard/EditInvitation';
import { Preview } from './components/Preview';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/edit" element={<EditInvitation templateId={null} isStandalone={true} />} />
          <Route path="/preview/:id" element={<Preview />} />
          {/* Redirect any other path to landing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

