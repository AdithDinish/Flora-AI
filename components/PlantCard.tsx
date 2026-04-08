
import React from 'react';
import { PlantResult } from '../types';

interface PlantCardProps {
  result: PlantResult;
}

export const PlantCard: React.FC<PlantCardProps> = ({ result }) => {
  return (
    <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl overflow-hidden border border-gray-100 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="bg-emerald-600 p-5 md:p-8 text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-2 md:gap-0">
            <div>
              <h2 className="text-2xl md:text-4xl font-bold serif-font mb-1">{result.plantName}</h2>
              <p className="text-emerald-100 italic text-sm md:text-lg">{result.scientificName}</p>
            </div>
            <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-sm self-start">
              {Math.round(result.identificationCertainty * 100)}% Certain
            </div>
          </div>
          <p className="mt-4 md:mt-6 text-emerald-50 leading-relaxed text-sm md:text-lg max-w-2xl">
            {result.description}
          </p>
        </div>
        <i className="fas fa-leaf absolute -right-8 -bottom-8 text-white/10 text-[8rem] md:text-[12rem] rotate-12"></i>
      </div>

      <div className="p-5 md:p-8">
        <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-4 md:mb-6 flex items-center gap-2">
          <i className="fas fa-hand-holding-heart text-emerald-600"></i>
          Care Instructions
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          <div className="space-y-4 md:space-y-6">
            <div className="flex gap-3 md:gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-50 rounded-xl md:rounded-2xl flex items-center justify-center text-blue-600 shrink-0">
                <i className="fas fa-tint text-lg md:text-xl"></i>
              </div>
              <div>
                <h4 className="font-bold text-gray-800 text-sm md:text-base">Watering</h4>
                <p className="text-gray-600 text-xs md:text-sm leading-relaxed">{result.careInstructions.water}</p>
              </div>
            </div>

            <div className="flex gap-3 md:gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-yellow-50 rounded-xl md:rounded-2xl flex items-center justify-center text-yellow-600 shrink-0">
                <i className="fas fa-sun text-lg md:text-xl"></i>
              </div>
              <div>
                <h4 className="font-bold text-gray-800 text-sm md:text-base">Light</h4>
                <p className="text-gray-600 text-xs md:text-sm leading-relaxed">{result.careInstructions.light}</p>
              </div>
            </div>

            <div className="flex gap-3 md:gap-4">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-orange-50 rounded-xl md:rounded-2xl flex items-center justify-center text-orange-600 shrink-0">
                <i className="fas fa-thermometer-half text-lg md:text-xl"></i>
              </div>
              <div>
                <h4 className="font-bold text-gray-800 text-sm md:text-base">Temperature</h4>
                <p className="text-gray-600 text-xs md:text-sm leading-relaxed">{result.careInstructions.temperature}</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl md:rounded-2xl p-4 md:p-6">
            <h4 className="font-bold text-gray-800 mb-3 md:mb-4 flex items-center gap-2 text-sm md:text-base">
              <i className="fas fa-lightbulb text-emerald-600"></i>
              Expert Tips
            </h4>
            <ul className="space-y-2 md:space-y-2 md:space-y-3">
              {result.careInstructions.tips.map((tip, idx) => (
                <li key={idx} className="flex gap-2 md:gap-3 text-xs md:text-sm text-gray-600">
                  <span className="text-emerald-500 font-bold">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 md:mt-10 pt-6 md:pt-10 border-t border-gray-100">
          <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-3 md:mb-4">Common Problems</h3>
          <div className="flex flex-wrap gap-2">
            {result.commonProblems.map((problem, idx) => (
              <span key={idx} className="bg-red-50 text-red-700 px-3 md:px-4 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-medium border border-red-100">
                {problem}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
