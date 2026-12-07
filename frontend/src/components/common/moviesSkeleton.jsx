import React, { useState, useEffect } from 'react';
import Skeleton from './skeleton';
import TableSkeleton from './tableSkeleton';

const MoviesSkeleton = () => {
  const [showWakeupHint, setShowWakeupHint] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowWakeupHint(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {showWakeupHint && (
        <div
          role="status"
          className="mb-4 flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
        >
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-amber-400" />
          <span>
            Waking up the server… Free-tier hosting can take 30–50 seconds on the first visit after inactivity.
          </span>
        </div>
      )}
      <div className="d-flex justify-content-between align-items-start mb-4">
        <div>
          <Skeleton width="150px" height="32px" className="mb-2" />
          <Skeleton width="200px" height="16px" />
        </div>
        <Skeleton width="120px" height="38px" rounded />
      </div>

      <div className="row">
        <div className="col-3">
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <Skeleton width="80px" height="20px" className="mb-3" />
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="mb-2">
                  <Skeleton width="100%" height="40px" rounded />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col">
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <div className="mb-3">
                <Skeleton width="100%" height="38px" rounded />
              </div>
              <TableSkeleton rows={8} columns={5} />
            </div>
          </div>
          <div className="d-flex justify-content-center mb-4">
            <Skeleton width="300px" height="40px" rounded />
          </div>
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <Skeleton width="100%" height="200px" rounded />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MoviesSkeleton;
