// import React from 'react';
import { Home } from 'lucide-react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4">
      <div className="bg-white rounded-lg shadow-sm p-8 md:p-12 max-w-2xl w-full text-center border border-slate-100">
        <h1 className="text-[150px] leading-none font-bold text-slate-300 tracking-tighter mb-4">
          404
        </h1>
        
        <h2 className="text-2xl md:text-3xl font-semibold text-slate-800 mb-6">
          The page you're looking for is not found.
        </h2>
        
        <hr className="border-slate-200 w-full mb-6" />
        
        <p className="text-slate-500 mb-8 max-w-lg mx-auto">
          Make sure the address is correct and that the page hasn't moved. 
          If you think this is a mistake,{' '}
          <a href="/contact" className="text-blue-500 hover:underline">
            contact us
          </a>
          .
        </p>
        
        <Link 
          to="/" 
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-md transition-colors"
        >
          <Home className="w-5 h-5" />
          Take me home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
