'use client';

import React, { useState, useMemo, useEffect, useLayoutEffect, useRef } from 'react';
import { getAllExams, searchExams, getExamCategories, type Exam, type DocumentSpec } from '@/data/exams';
import { ChevronDown, Search, X, Plus } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';

interface ExamSearchProps {
  onSelect: (exam: Exam) => void;
  selectedExamId?: string;
}

interface CustomSizeForm {
  width: string;
  height: string;
  minKB: string;
  maxKB: string;
  format: 'jpg' | 'png';
}

export default function ExamSearch({ onSelect, selectedExamId }: ExamSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [currentPlaceholder, setCurrentPlaceholder] = useState('Search image tool...');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [isMounted, setIsMounted] = useState(false);
  const [showCustomSize, setShowCustomSize] = useState(false);
  const [customForm, setCustomForm] = useState<CustomSizeForm>({
    width: '',
    height: '',
    minKB: '',
    maxKB: '',
    format: 'jpg',
  });
  const containerRef = useRef<HTMLDivElement>(null);
  // The typed term not yet reported to GA4 as `exam_search`.
  const pendingSearchRef = useRef('');

  // Memoize data fetching to prevent unnecessary recalculations
  const allExams = useMemo(() => getAllExams(), []);
  const categories = useMemo(() => getExamCategories(), []);

  // Load last custom size from localStorage on mount (only once)
  useEffect(() => {
    const saved = localStorage.getItem('kbsnap-custom-size');
    if (saved) {
      try {
        setCustomForm(JSON.parse(saved));
      } catch (e) {
        // Ignore parse errors
      }
    }
  }, []);

  // Popular tool labels used in the search placeholder; keeps the UI tool-first without exposing legacy exam preset routes.
  const placeholderExams = useMemo(() => {
    const popular = ['upsc', 'ssc-cgl', 'neet-ug', 'neet-pg', 'ibps', 'jee-main', 'gate', 'rrb-ntpc'];
    return popular
      .map((id) => allExams.find((e) => e.id === id))
      .filter(Boolean) as Exam[];
  }, [allExams]);

  // Mark as mounted after hydration to prevent hydration mismatch
  useLayoutEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    pendingSearchRef.current = searchQuery;
  }, [searchQuery]);

  /** Sends `exam_search` once per typed term: when a result is chosen, or when the list closes without one. */
  function reportSearch(clickedExam?: Exam) {
    const term = pendingSearchRef.current.trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 50);
    pendingSearchRef.current = '';
    if (!term) return;
    trackEvent('exam_search', {
      search_term: term,
      result_clicked: Boolean(clickedExam),
      result_count: searchExams(term).length,
      ...(clickedExam ? { exam_id: clickedExam.id } : {}),
    });
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    if ((!isOpen && !showCustomSize) || !isMounted) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        reportSearch();
        setIsOpen(false);
        setShowCustomSize(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, showCustomSize, isMounted]);

  // Rotate placeholder text every 3 seconds (only on client, and only when NOT searching)
  useEffect(() => {
    if (!isMounted || placeholderExams.length === 0 || searchQuery) return;

    const timer = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholderExams.length);
    }, 3000);

    return () => clearInterval(timer);
  }, [isMounted, placeholderExams.length, searchQuery]);

  // Update placeholder text when index changes (only on client)
  useEffect(() => {
    if (!isMounted || placeholderExams.length === 0) return;
    
    const exam = placeholderExams[placeholderIndex];
    setCurrentPlaceholder(exam ? `Search ${exam.name}...` : 'Search image tool...');
  }, [placeholderIndex, placeholderExams, isMounted]);

  const filteredExams = useMemo(() => {
    if (!searchQuery && !activeCategory) return allExams;
    
    let results = allExams;
    
    if (activeCategory) {
      results = results.filter(exam => exam.category === activeCategory);
    }
    
    if (searchQuery) {
      results = searchExams(searchQuery);
      if (activeCategory) {
        results = results.filter(exam => exam.category === activeCategory);
      }
    }
    
    return results;
  }, [searchQuery, activeCategory, allExams.length]);

  const selectedExam = allExams.find(e => e.id === selectedExamId);

  const handleSelect = (exam: Exam) => {
    if (exam.id !== 'custom-spec') reportSearch(exam);
    onSelect(exam);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleCustomSizeSubmit = () => {
    const width = parseInt(customForm.width);
    const height = parseInt(customForm.height);
    const maxKB = parseInt(customForm.maxKB);
    const minKB = customForm.minKB ? parseInt(customForm.minKB) : 0;

    // Validation
    if (!width || !height || !maxKB || width <= 0 || height <= 0 || maxKB <= 0) {
      alert('Please enter valid dimensions');
      return;
    }

    if (minKB && minKB >= maxKB) {
      alert('Min KB must be less than Max KB');
      return;
    }

    // Save to localStorage
    localStorage.setItem('kbsnap-custom-size', JSON.stringify(customForm));

    // Create synthetic exam object
    const customExam: Exam = {
      id: 'custom-spec',
      name: `Custom: ${width}×${height}px`,
      category: 'Other',
      documents: [
        {
          type: 'photo',
          label: 'Custom Photo',
          spec: {
            w: width,
            h: height,
            minKB: minKB,
            maxKB: maxKB,
            format: customForm.format.toUpperCase(), // Add format (JPG or PNG)
          },
        },
      ],
    };

    handleSelect(customExam);
    setShowCustomSize(false);
  };

  const handleCustomSizeChange = (field: keyof CustomSizeForm, value: string) => {
    setCustomForm(prev => ({ ...prev, [field]: value }));
  };

  const handleClear = () => {
    setSearchQuery('');
    setActiveCategory(null);
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Exam Search Dropdown */}
      <button
        onClick={() => {
          if (isOpen) reportSearch();
          setIsOpen(!isOpen);
        }}
        className="w-full px-4 py-3 sm:py-4 border-2 border-white border-opacity-30 rounded-xl bg-white bg-opacity-5 backdrop-blur-sm text-white text-left flex items-center gap-3 hover:bg-opacity-10 hover:border-opacity-50 focus:outline-none focus:ring-2 focus:ring-yellow-300 transition min-h-12 sm:min-h-14"
        aria-expanded={isOpen}
        suppressHydrationWarning
      >
        <Search size={20} className="text-white flex-shrink-0" />
        <span className="font-medium flex-1 text-sm sm:text-base">
          {selectedExam ? selectedExam.name : currentPlaceholder}
        </span>
        <ChevronDown size={20} className={`transition-transform text-white flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-3 bg-white rounded-xl shadow-2xl z-50 max-h-96 overflow-hidden flex flex-col border border-gray-200">
          {/* Search Input */}
          <div className="p-4 border-b border-gray-200 flex gap-3">
            <Search size={18} className="text-gray-400 flex-shrink-0 mt-1" />
            <input
              type="text"
              placeholder={currentPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchQuery.trim() && filteredExams.length > 0) {
                  e.preventDefault();
                  handleSelect(filteredExams[0]);
                } else if (e.key === 'Escape') {
                  reportSearch();
                  setIsOpen(false);
                }
              }}
              aria-label="Search exams"
              data-testid="exam-search-input"
              autoFocus
              className="flex-1 outline-none text-sm font-medium text-gray-900 placeholder-gray-400"
            />
            {(searchQuery || activeCategory) && (
              <button
                onClick={handleClear}
                className="text-gray-400 hover:text-gray-600 flex-shrink-0"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Category Chips */}
          <div className="p-3 sm:p-4 border-b border-gray-200 flex flex-wrap gap-2 bg-gray-50">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(activeCategory === category ? null : category)}
                className={`px-3 sm:px-4 py-2 rounded-full text-xs font-semibold transition-all min-h-9 sm:min-h-10 ${
                  activeCategory === category
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-blue-400'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Exam List */}
          <div className="overflow-y-auto flex-1">
            {filteredExams.length > 0 ? (
              filteredExams.map((exam) => (
                <button
                  key={exam.id}
                  onClick={() => handleSelect(exam)}
                  className={`w-full text-left px-4 py-3 sm:py-4 border-b border-gray-100 hover:bg-blue-50 transition-colors min-h-12 sm:min-h-14 ${
                    selectedExamId === exam.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''
                  }`}
                >
                  <div className="font-semibold text-sm text-gray-900">{exam.name}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {exam.documents.length} document{exam.documents.length !== 1 ? 's' : ''} • {exam.category}
                  </div>
                </button>
              ))
            ) : (
              <div className="p-4 sm:p-6 text-center text-gray-500 text-sm">
                No exams found. Try a different search.
              </div>
            )}
          </div>

          {/* Footer: Total Count */}
          <div className="p-2 sm:p-3 bg-gradient-to-r from-blue-50 to-indigo-50 text-xs text-gray-600 border-t border-gray-200 text-center font-medium">
            {filteredExams.length} of {allExams.length} presets
          </div>
        </div>
      )}
    </div>
  );
}
