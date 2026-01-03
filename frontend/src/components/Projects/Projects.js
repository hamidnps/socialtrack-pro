import React from 'react';

const Projects = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Projects
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Organize tasks into campaigns and projects.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="text-center py-12">
          <i className="fas fa-project-diagram text-6xl text-gray-300 dark:text-gray-600 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Project Management
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Group related tasks into projects for better organization and tracking.
          </p>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h4 className="font-semibold mb-2">Campaign Management</h4>
              <p>Organize social media campaigns with multiple tasks and team members.</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h4 className="font-semibold mb-2">Timeline Tracking</h4>
              <p>Monitor project timelines and ensure timely delivery of content.</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h4 className="font-semibold mb-2">Team Collaboration</h4>
              <p>Assign team members to projects and track collective progress.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Projects;