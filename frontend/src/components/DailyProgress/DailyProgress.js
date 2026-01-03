import React from 'react';

const DailyProgress = () => {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Daily Progress
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Track your daily activities and progress.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="text-center py-12">
          <i className="fas fa-calendar-day text-6xl text-gray-300 dark:text-gray-600 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Daily Progress Tracking
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            This feature allows team members to log daily activities, track time spent on tasks, and monitor progress.
          </p>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h4 className="font-semibold mb-2">Features:</h4>
              <ul className="space-y-1">
                <li>• Interactive calendar view</li>
                <li>• Daily activity logging</li>
                <li>• Time tracking</li>
                <li>• Progress notes</li>
              </ul>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h4 className="font-semibold mb-2">Benefits:</h4>
              <ul className="space-y-1">
                <li>• Track productivity</li>
                <li>• Identify patterns</li>
                <li>• Improve time management</li>
                <li>• Better reporting</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyProgress;