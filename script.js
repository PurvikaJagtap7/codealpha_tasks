/**
 * Professional Age Calculator
 * Google-level code quality implementation
 * Features: Advanced analytics, animations, accessibility, performance optimization
 */

class ProfessionalAgeCalculator {
  constructor() {
    // DOM Elements
    this.elements = {
      loadingScreen: document.getElementById('loadingScreen'),
      form: document.getElementById('ageCalculatorForm'),
      daySelect: document.getElementById('day'),
      monthSelect: document.getElementById('month'),
      yearSelect: document.getElementById('year'),
      resultsSection: document.getElementById('resultsSection'),
      currentDateEl: document.getElementById('currentDate'),
      
      // Result elements
      primaryAgeEl: document.getElementById('primaryAge'),
      exactAgeEl: document.getElementById('exactAge'),
      totalDaysEl: document.getElementById('totalDaysLived'),
      totalHoursEl: document.getElementById('totalHoursLived'),
      totalMinutesEl: document.getElementById('totalMinutesLived'),
      totalSecondsEl: document.getElementById('totalSeconds'),
      totalWeeksEl: document.getElementById('totalWeeks'),
      totalMonthsEl: document.getElementById('totalMonths'),
      nextBirthdayEl: document.getElementById('nextBirthday'),
      weekDayEl: document.getElementById('weekDay'),
      zodiacSignEl: document.getElementById('zodiacSign'),
      timelineEl: document.getElementById('timeline'),
      funFactsEl: document.getElementById('funFacts'),
      
      // Interactive elements
      computeBtn: document.getElementById('computeBtn'),
      todayBtn: document.getElementById('todayBtn'),
      clearBtn: document.getElementById('clearBtn'),
      copyBtn: document.getElementById('copyBtn'),
      downloadBtn: document.getElementById('downloadBtn'),
      shareBtn: document.getElementById('shareBtn'),
      themeToggle: document.getElementById('themeToggle'),
      toastContainer: document.getElementById('toastContainer')
    };

    // Configuration
    this.config = {
      animationDurations: {
        fast: 300,
        normal: 600,
        slow: 1000
      },
      numberAnimationDuration: 1500,
      toastDuration: 4000,
      maxYear: new Date().getFullYear(),
      minYear: 1900
    };

    // State
    this.state = {
      isCalculating: false,
      hasResults: false,
      birthDate: null,
      ageData: null
    };

    // Initialize application
    this.init();
  }

  /**
   * Initialize the application
   */
  async init() {
    try {
      await this.showLoadingScreen();
      this.setupDOM();
      this.setupEventListeners();
      this.setupAccessibility();
      this.displayCurrentDate();
      this.hideLoadingScreen();
      
      // Performance monitoring
      this.measurePerformance();
    } catch (error) {
      console.error('Failed to initialize calculator:', error);
      this.showToast('Failed to initialize calculator', 'error');
    }
  }

  /**
   * Show loading screen with animation
   */
  async showLoadingScreen() {
    return new Promise((resolve) => {
      setTimeout(resolve, 1200); // Simulate loading time
    });
  }

  /**
   * Hide loading screen
   */
  hideLoadingScreen() {
    this.elements.loadingScreen.classList.add('hidden');
    setTimeout(() => {
      this.elements.loadingScreen.style.display = 'none';
    }, 500);
  }

  /**
   * Setup DOM elements
   */
  setupDOM() {
    this.populateSelects();
    this.setupFormValidation();
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Form submission
    this.elements.form.addEventListener('submit', this.handleFormSubmit.bind(this));
    
    // Date validation
    this.elements.monthSelect.addEventListener('change', this.updateDaysInMonth.bind(this));
    this.elements.yearSelect.addEventListener('change', this.updateDaysInMonth.bind(this));
    
    // Quick actions
    this.elements.todayBtn?.addEventListener('click', this.setToday.bind(this));
    this.elements.clearBtn?.addEventListener('click', this.clearForm.bind(this));
    
    // Share actions
    this.elements.copyBtn?.addEventListener('click', this.copyResults.bind(this));
    this.elements.downloadBtn?.addEventListener('click', this.downloadResults.bind(this));
    this.elements.shareBtn?.addEventListener('click', this.shareResults.bind(this));
    
    // Theme toggle
    this.elements.themeToggle?.addEventListener('click', this.toggleTheme.bind(this));
    
    // Keyboard shortcuts
    document.addEventListener('keydown', this.handleKeyboardShortcuts.bind(this));
    
    // Real-time validation
    [this.elements.daySelect, this.elements.monthSelect, this.elements.yearSelect].forEach(select => {
      select.addEventListener('change', this.validateField.bind(this));
      select.addEventListener('blur', this.validateField.bind(this));
    });

    // Responsive updates
    window.addEventListener('resize', this.debounce(this.handleResize.bind(this), 250));
  }

  /**
   * Setup accessibility features
   */
  setupAccessibility() {
    // Add ARIA live regions for dynamic content
    this.elements.resultsSection.setAttribute('aria-live', 'polite');
    
    // Enhanced keyboard navigation
    this.setupKeyboardNavigation();
    
    // Screen reader announcements
    this.setupScreenReaderSupport();
  }

  /**
   * Setup keyboard navigation
   */
  setupKeyboardNavigation() {
    const focusableElements = this.elements.form.querySelectorAll(
      'select, button, [tabindex]:not([tabindex="-1"])'
    );
    
    focusableElements.forEach((element, index) => {
      element.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'Tab' && !e.shiftKey) {
          e.preventDefault();
          const nextIndex = (index + 1) % focusableElements.length;
          focusableElements[nextIndex].focus();
        } else if (e.key === 'ArrowUp' || e.key === 'Tab' && e.shiftKey) {
          e.preventDefault();
          const prevIndex = (index - 1 + focusableElements.length) % focusableElements.length;
          focusableElements[prevIndex].focus();
        }
      });
    });
  }

  /**
   * Setup screen reader support
   */
  setupScreenReaderSupport() {
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'assertive');
    announcer.setAttribute('aria-atomic', 'true');
    announcer.className = 'sr-only';
    announcer.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)';
    document.body.appendChild(announcer);
    this.announcer = announcer;
  }

  /**
   * Announce to screen readers
   */
  announce(message) {
    if (this.announcer) {
      this.announcer.textContent = message;
    }
  }

  /**
   * Display current date in navigation
   */
  displayCurrentDate() {
    const now = new Date();
    const options = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    this.elements.currentDateEl.textContent = now.toLocaleDateString('en-US', options);
  }

  /**
   * Populate select dropdowns
   */
  populateSelects() {
    // Populate days (1-31)
    this.populateDays();
    
    // Populate years (current year back to 1900)
    this.populateYears();
  }

  /**
   * Populate days dropdown
   */
  populateDays(maxDays = 31) {
    const currentDay = this.elements.daySelect.value;
    this.elements.daySelect.innerHTML = '<option value="">DD</option>';
    
    for (let i = 1; i <= maxDays; i++) {
      const option = document.createElement('option');
      option.value = i;
      option.textContent = i.toString().padStart(2, '0');
      this.elements.daySelect.appendChild(option);
    }
    
    // Restore selection if valid
    if (currentDay && currentDay <= maxDays) {
      this.elements.daySelect.value = currentDay;
    }
  }

  /**
   * Populate years dropdown
   */
  populateYears() {
    const currentYear = this.config.maxYear;
    const fragment = document.createDocumentFragment();
    
    for (let i = currentYear; i >= this.config.minYear; i--) {
      const option = document.createElement('option');
      option.value = i;
      option.textContent = i;
      fragment.appendChild(option);
    }
    
    this.elements.yearSelect.appendChild(fragment);
  }

  /**
   * Update days in month based on selected month and year
   */
  updateDaysInMonth() {
    const month = parseInt(this.elements.monthSelect.value);
    const year = parseInt(this.elements.yearSelect.value);
    
    if (!isNaN(month) && !isNaN(year)) {
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      this.populateDays(daysInMonth);
    }
  }

  /**
   * Setup form validation
   */
  setupFormValidation() {
    this.validationRules = {
      day: {
        required: true,
        validate: (value) => value >= 1 && value <= 31
      },
      month: {
        required: true,
        validate: (value) => value >= 0 && value <= 11
      },
      year: {
        required: true,
        validate: (value) => value >= this.config.minYear && value <= this.config.maxYear
      }
    };
  }

  /**
   * Validate individual field
   */
  validateField(event) {
    const field = event.target;
    const fieldName = field.name;
    const value = field.value;
    const rules = this.validationRules[fieldName];
    
    if (!rules) return true;
    
    const errorElement = document.getElementById(`${fieldName}-error`);
    
    // Clear previous error
    this.clearFieldError(field, errorElement);
    
    // Check if required
    if (rules.required && !value) {
      this.setFieldError(field, errorElement, 'This field is required');
      return false;
    }
    
    // Check custom validation
    if (value && rules.validate && !rules.validate(parseInt(value))) {
      this.setFieldError(field, errorElement, 'Please select a valid value');
      return false;
    }
    
    return true;
  }

  /**
   * Set field error state
   */
  setFieldError(field, errorElement, message) {
    field.classList.add('error');
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.setAttribute('aria-hidden', 'false');
    }
  }

  /**
   * Clear field error state
   */
  clearFieldError(field, errorElement) {
    field.classList.remove('error');
    if (errorElement) {
      errorElement.textContent = '';
      errorElement.setAttribute('aria-hidden', 'true');
    }
  }

  /**
   * Validate entire form
   */
  validateForm() {
    const fields = [this.elements.daySelect, this.elements.monthSelect, this.elements.yearSelect];
    let isValid = true;
    
    fields.forEach(field => {
      const fieldValid = this.validateField({ target: field });
      if (!fieldValid) isValid = false;
    });
    
    // Additional validation for valid date
    if (isValid) {
      const day = parseInt(this.elements.daySelect.value);
      const month = parseInt(this.elements.monthSelect.value);
      const year = parseInt(this.elements.yearSelect.value);
      
      const date = new Date(year, month, day);
      const today = new Date();
      
      if (date > today) {
        this.setFieldError(this.elements.daySelect, 
          document.getElementById('day-error'), 
          'Birth date cannot be in the future');
        isValid = false;
      }
      
      // Check if date is valid (e.g., Feb 30 doesn't exist)
      if (date.getDate() !== day || date.getMonth() !== month || date.getFullYear() !== year) {
        this.setFieldError(this.elements.daySelect, 
          document.getElementById('day-error'), 
          'Please enter a valid date');
        isValid = false;
      }
    }
    
    return isValid;
  }

  /**
   * Handle form submission
   */
  async handleFormSubmit(event) {
    event.preventDefault();
    
    if (this.state.isCalculating) return;
    
    if (!this.validateForm()) {
      this.showToast('Please correct the errors and try again', 'error');
      return;
    }
    
    await this.calculateAge();
  }

  /**
   * Calculate age and display results
   */
  async calculateAge() {
    try {
      this.state.isCalculating = true;
      this.setLoadingState(true);
      
      const day = parseInt(this.elements.daySelect.value);
      const month = parseInt(this.elements.monthSelect.value);
      const year = parseInt(this.elements.yearSelect.value);
      
      this.state.birthDate = new Date(year, month, day);
      this.state.ageData = this.computeAgeData(this.state.birthDate);
      
      // Simulate calculation delay for better UX
      await this.delay(800);
      
      this.displayResults();
      this.showResultsSection();
      this.state.hasResults = true;
      
      this.showToast('Age calculated successfully!', 'success');
      this.announce('Age calculation completed. Results are now available.');
      
    } catch (error) {
      console.error('Error calculating age:', error);
      this.showToast('Error calculating age. Please try again.', 'error');
    } finally {
      this.state.isCalculating = false;
      this.setLoadingState(false);
    }
  }

  /**
   * Compute comprehensive age data
   */
  computeAgeData(birthDate) {
    const now = new Date();
    const diffMs = now - birthDate;
    
    // Basic calculations
    const totalSeconds = Math.floor(diffMs / 1000);
    const totalMinutes = Math.floor(totalSeconds / 60);
    const totalHours = Math.floor(totalMinutes / 60);
    const totalDays = Math.floor(totalHours / 24);
    const totalWeeks = Math.floor(totalDays / 7);
    
    // Exact age calculation
    let years = now.getFullYear() - birthDate.getFullYear();
    let months = now.getMonth() - birthDate.getMonth();
    let days = now.getDate() - birthDate.getDate();
    
    if (days < 0) {
      months--;
      const lastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      days += lastMonth.getDate();
    }
    
    if (months < 0) {
      years--;
      months += 12;
    }
    
    const totalMonths = years * 12 + months;
    
    // Next birthday calculation
    const nextBirthday = new Date(now.getFullYear(), birthDate.getMonth(), birthDate.getDate());
    if (nextBirthday < now) {
      nextBirthday.setFullYear(now.getFullYear() + 1);
    }
    const daysUntilBirthday = Math.ceil((nextBirthday - now) / (1000 * 60 * 60 * 24));
    
    // Day of week born
    const dayOfWeek = birthDate.toLocaleDateString('en-US', { weekday: 'long' });
    
    // Zodiac sign
    const zodiacSign = this.getZodiacSign(birthDate.getMonth() + 1, birthDate.getDate());
    
    return {
      exact: { years, months, days },
      totals: {
        seconds: totalSeconds,
        minutes: totalMinutes,
        hours: totalHours,
        days: totalDays,
        weeks: totalWeeks,
        months: totalMonths
      },
      nextBirthday: daysUntilBirthday,
      dayOfWeek,
      zodiacSign,
      birthDate
    };
  }

  /**
   * Get zodiac sign based on birth date
   */
  getZodiacSign(month, day) {
    const signs = [
      { sign: 'Capricorn', start: [12, 22], end: [1, 19] },
      { sign: 'Aquarius', start: [1, 20], end: [2, 18] },
      { sign: 'Pisces', start: [2, 19], end: [3, 20] },
      { sign: 'Aries', start: [3, 21], end: [4, 19] },
      { sign: 'Taurus', start: [4, 20], end: [5, 20] },
      { sign: 'Gemini', start: [5, 21], end: [6, 20] },
      { sign: 'Cancer', start: [6, 21], end: [7, 22] },
      { sign: 'Leo', start: [7, 23], end: [8, 22] },
      { sign: 'Virgo', start: [8, 23], end: [9, 22] },
      { sign: 'Libra', start: [9, 23], end: [10, 22] },
      { sign: 'Scorpio', start: [10, 23], end: [11, 21] },
      { sign: 'Sagittarius', start: [11, 22], end: [12, 21] }
    ];
    
    for (const { sign, start, end } of signs) {
      if ((month === start[0] && day >= start[1]) || 
          (month === end[0] && day <= end[1])) {
        return sign;
      }
    }
    
    return 'Capricorn'; // Default fallback
  }

  /**
   * Display calculated results with animations
   */
  displayResults() {
    const data = this.state.ageData;
    
    // Update primary age badge
    this.elements.primaryAgeEl.textContent = `${data.exact.years} years old`;
    
    // Update exact age
    this.animateNumber(this.elements.exactAgeEl.querySelector('.years'), data.exact.years);
    this.animateNumber(this.elements.exactAgeEl.querySelector('.months'), data.exact.months);
    this.animateNumber(this.elements.exactAgeEl.querySelector('.days'), data.exact.days);
    
    // Update metrics with animations
    this.animateNumber(this.elements.totalDaysEl, data.totals.days);
    this.animateNumber(this.elements.totalHoursEl, data.totals.hours);
    this.animateNumber(this.elements.totalMinutesEl, data.totals.minutes);
    this.animateNumber(this.elements.totalSecondsEl, data.totals.seconds);
    this.animateNumber(this.elements.totalWeeksEl, data.totals.weeks);
    this.animateNumber(this.elements.totalMonthsEl, data.totals.months);
    
    // Update other fields
    this.elements.nextBirthdayEl.textContent = `${data.nextBirthday} days`;
    this.elements.weekDayEl.textContent = data.dayOfWeek;
    this.elements.zodiacSignEl.textContent = data.zodiacSign;
    
    // Generate timeline and fun facts
    this.generateTimeline(data);
    this.generateFunFacts(data);
  }

  /**
   * Animate number changes
   */
  animateNumber(element, targetValue, duration = this.config.numberAnimationDuration) {
    const startValue = 0;
    const startTime = performance.now();
    
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (ease-out)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.floor(startValue + (targetValue - startValue) * easeOut);
      
      element.textContent = this.formatNumber(currentValue);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        element.textContent = this.formatNumber(targetValue);
      }
    };
    
    requestAnimationFrame(animate);
  }

  /**
   * Format number with commas
   */
  formatNumber(num) {
    return num.toLocaleString();
  }

  /**
   * Generate timeline of milestones
   */
  generateTimeline(data) {
    const milestones = [
      { age: 0, title: 'Born', description: `You were born on ${data.birthDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}` },
      { age: 1, title: 'First Birthday', description: 'Celebrated your first year of life' },
      { age: 5, title: 'School Age', description: 'Ready to start elementary education' },
      { age: 10, title: 'First Decade', description: 'Completed your first 10 years' },
      { age: 13, title: 'Teenager', description: 'Entered the teenage years' },
      { age: 16, title: 'Sweet Sixteen', description: 'A milestone birthday in many cultures' },
      { age: 18, title: 'Legal Adult', description: 'Reached legal adulthood' },
      { age: 21, title: 'Coming of Age', description: 'Full adult privileges in most countries' },
      { age: 25, title: 'Quarter Century', description: 'Completed 25 years of life' },
      { age: 30, title: 'Thirties', description: 'Entered your fourth decade' },
      { age: 40, title: 'Fabulous Forties', description: 'Life begins at 40!' },
      { age: 50, title: 'Golden Fifties', description: 'Half a century of experiences' },
      { age: 65, title: 'Senior Years', description: 'Traditional retirement age' },
      { age: 100, title: 'Centenarian', description: 'A full century of life!' }
    ];
    
    const currentAge = data.exact.years;
    const relevantMilestones = milestones.filter(m => m.age <= currentAge).slice(-5);
    
    // Add next milestone
    const nextMilestone = milestones.find(m => m.age > currentAge);
    if (nextMilestone) {
      relevantMilestones.push({
        ...nextMilestone,
        title: `Upcoming: ${nextMilestone.title}`,
        description: `In ${nextMilestone.age - currentAge} years: ${nextMilestone.description}`,
        upcoming: true
      });
    }
    
    this.elements.timelineEl.innerHTML = '';
    
    relevantMilestones.forEach((milestone, index) => {
      const item = document.createElement('div');
      item.className = 'timeline-item';
      item.style.animationDelay = `${index * 0.1}s`;
      
      if (milestone.upcoming) {
        item.style.opacity = '0.7';
      }
      
      item.innerHTML = `
        <div class="timeline-content">
          <div class="timeline-title-text">${milestone.title}</div>
          <div class="timeline-desc">${milestone.description}</div>
        </div>
      `;
      
      this.elements.timelineEl.appendChild(item);
    });
  }

  /**
   * Generate fun facts
   */
  generateFunFacts(data) {
    const facts = [
      `You've lived through approximately ${Math.floor(data.totals.days / 365.25)} New Year celebrations!`,
      `Your heart has beaten approximately ${Math.floor(data.totals.minutes * 70).toLocaleString()} times!`,
      `You've experienced about ${Math.floor(data.totals.days / 29.5)} full moon cycles.`,
      `You've been alive for ${Math.floor(data.totals.hours / 8760)} leap years.`,
      `You've breathed approximately ${Math.floor(data.totals.minutes * 20).toLocaleString()} times!`,
      `You've witnessed about ${Math.floor(data.totals.days / 365.25 * 4)} seasons change.`
    ];
    
    this.elements.funFactsEl.innerHTML = '';
    
    facts.slice(0, 4).forEach((fact, index) => {
      const factElement = document.createElement('div');
      factElement.className = 'fun-fact';
      factElement.textContent = fact;
      factElement.style.animationDelay = `${index * 0.1}s`;
      factElement.style.animation = 'fadeInUp 0.6s ease-out forwards';
      factElement.style.opacity = '0';
      
      this.elements.funFactsEl.appendChild(factElement);
    });
  }

  /**
   * Show results section with animation
   */
  showResultsSection() {
    this.elements.resultsSection.classList.add('show');
    
    // Animate metric cards
    const metricCards = this.elements.resultsSection.querySelectorAll('.metric-card');
    metricCards.forEach((card, index) => {
      card.style.animationDelay = `${index * 0.1}s`;
      card.style.animation = 'slideInRight 0.6s ease-out forwards';
    });
  }

  /**
   * Set loading state
   */
  setLoadingState(loading) {
    if (loading) {
      this.elements.computeBtn.classList.add('loading');
      this.elements.computeBtn.disabled = true;
    } else {
      this.elements.computeBtn.classList.remove('loading');
      this.elements.computeBtn.disabled = false;
    }
  }

  /**
   * Set form to today's date
   */
  setToday() {
    const today = new Date();
    this.elements.daySelect.value = today.getDate();
    this.elements.monthSelect.value = today.getMonth();
    this.elements.yearSelect.value = today.getFullYear();
    
    this.showToast('Set to today\'s date', 'info');
  }

  /**
   * Clear form
   */
  clearForm() {
    this.elements.daySelect.value = '';
    this.elements.monthSelect.value = '';
    this.elements.yearSelect.value = '';
    
    // Clear errors
    document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
    document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    
    // Hide results
    this.elements.resultsSection.classList.remove('show');
    this.state.hasResults = false;
    
    this.showToast('Form cleared', 'info');
  }

  /**
   * Copy results to clipboard
   */
  async copyResults() {
    if (!this.state.hasResults) {
      this.showToast('No results to copy', 'warning');
      return;
    }
    
    const data = this.state.ageData;
    const text = `
My Age Analysis:
• Exact Age: ${data.exact.years} years, ${data.exact.months} months, ${data.exact.days} days
• Total Days Lived: ${data.totals.days.toLocaleString()}
• Total Hours Lived: ${data.totals.hours.toLocaleString()}
• Born on: ${data.dayOfWeek}
• Zodiac Sign: ${data.zodiacSign}
• Days until next birthday: ${data.nextBirthday}

Generated by AgeCalc Pro
    `.trim();
    
    try {
      await navigator.clipboard.writeText(text);
      this.showToast('Results copied to clipboard!', 'success');
    } catch (error) {
      this.showToast('Failed to copy results', 'error');
    }
  }

  /**
   * Download results as image
   */
  downloadResults() {
    if (!this.state.hasResults) {
      this.showToast('No results to download', 'warning');
      return;
    }
    
    // Create a canvas to generate the image
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 800;
    canvas.height = 600;
    
    // Background
    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('My Age Analysis', canvas.width / 2, 50);
    
    // Age data
    const data = this.state.ageData;
    ctx.font = '24px Arial';
    ctx.fillStyle = '#0ea5e9';
    ctx.fillText(`${data.exact.years} years, ${data.exact.months} months, ${data.exact.days} days old`, canvas.width / 2, 100);
    
    ctx.font = '18px Arial';
    ctx.fillStyle = '#cbd5e1';
    const stats = [
      `Days Lived: ${data.totals.days.toLocaleString()}`,
      `Hours Lived: ${data.totals.hours.toLocaleString()}`,
      `Born on: ${data.dayOfWeek}`,
      `Zodiac Sign: ${data.zodiacSign}`,
      `Days until birthday: ${data.nextBirthday}`
    ];
    
    stats.forEach((stat, index) => {
      ctx.fillText(stat, canvas.width / 2, 150 + index * 40);
    });
    
    // Footer
    ctx.font = '14px Arial';
    ctx.fillStyle = '#64748b';
    ctx.fillText('Generated by AgeCalc Pro', canvas.width / 2, canvas.height - 30);
    
    // Download
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'my-age-analysis.png';
      a.click();
      URL.revokeObjectURL(url);
      
      this.showToast('Age analysis downloaded!', 'success');
    });
  }

  /**
   * Share results using Web Share API
   */
  async shareResults() {
    if (!this.state.hasResults) {
      this.showToast('No results to share', 'warning');
      return;
    }
    
    const data = this.state.ageData;
    const text = `I'm ${data.exact.years} years, ${data.exact.months} months, and ${data.exact.days} days old! I've lived ${data.totals.days.toLocaleString()} days and counting. Check out your age analysis too!`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Age Analysis',
          text: text,
          url: window.location.href
        });
        this.showToast('Results shared successfully!', 'success');
      } catch (error) {
        if (error.name !== 'AbortError') {
          this.showToast('Failed to share results', 'error');
        }
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(text);
        this.showToast('Share text copied to clipboard!', 'success');
      } catch (error) {
        this.showToast('Sharing not supported', 'error');
      }
    }
  }

  /**
   * Toggle theme (placeholder for future implementation)
   */
  toggleTheme() {
    // Theme toggle functionality can be implemented here
    this.showToast('Theme toggle coming soon!', 'info');
  }

  /**
   * Handle keyboard shortcuts
   */
  handleKeyboardShortcuts(event) {
    // Ctrl/Cmd + Enter to calculate
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      this.elements.computeBtn.click();
    }
    
    // Escape to clear form
    if (event.key === 'Escape') {
      this.clearForm();
    }
    
    // Ctrl/Cmd + C to copy results
    if ((event.ctrlKey || event.metaKey) && event.key === 'c' && this.state.hasResults) {
      event.preventDefault();
      this.copyResults();
    }
  }

  /**
   * Handle window resize
   */
  handleResize() {
    // Responsive adjustments if needed
    if (window.innerWidth < 768 && this.state.hasResults) {
      // Mobile-specific adjustments
      this.elements.resultsSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  /**
   * Show toast notification
   */
  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
      success: 'fas fa-check-circle',
      error: 'fas fa-exclamation-circle',
      warning: 'fas fa-exclamation-triangle',
      info: 'fas fa-info-circle'
    };
    
    toast.innerHTML = `
      <div class="toast-content">
        <i class="${icons[type]} toast-icon" aria-hidden="true"></i>
        <span class="toast-message">${message}</span>
      </div>
      <button class="toast-close" aria-label="Close notification">
        <i class="fas fa-times"></i>
      </button>
    `;
    
    // Close button functionality
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
      this.hideToast(toast);
    });
    
    // Add to container
    this.elements.toastContainer.appendChild(toast);
    
    // Show with animation
    setTimeout(() => toast.classList.add('show'), 100);
    
    // Auto-hide after duration
    setTimeout(() => {
      this.hideToast(toast);
    }, this.config.toastDuration);
  }

  /**
   * Hide toast notification
   */
  hideToast(toast) {
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }

  /**
   * Debounce utility function
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Delay utility function
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Measure performance
   */
  measurePerformance() {
    if ('performance' in window) {
      window.addEventListener('load', () => {
        const perfData = performance.getEntriesByType('navigation')[0];
        const loadTime = perfData.loadEventEnd - perfData.loadEventStart;
        
        console.log(`Page load time: ${loadTime}ms`);
        
        // Report to analytics if needed
        if (loadTime > 3000) {
          console.warn('Page load time is over 3 seconds');
        }
      });
    }
  }

  /**
   * Error boundary
   */
  handleError(error, context = 'Unknown') {
    console.error(`Error in ${context}:`, error);
    
    // Show user-friendly error message
    this.showToast('Something went wrong. Please try again.', 'error');
    
    // Report to error tracking service if available
    if (window.errorTracker) {
      window.errorTracker.report(error, context);
    }
  }

  /**
   * Analytics tracking (placeholder)
   */
  trackEvent(eventName, properties = {}) {
    // Analytics implementation
    if (window.analytics) {
      window.analytics.track(eventName, {
        timestamp: new Date().toISOString(),
        ...properties
      });
    }
    
    console.log(`Event: ${eventName}`, properties);
  }

  /**
   * Feature detection
   */
  detectFeatures() {
    const features = {
      clipboard: !!navigator.clipboard,
      share: !!navigator.share,
      webp: this.supportsWebP(),
      intersectionObserver: 'IntersectionObserver' in window,
      performanceObserver: 'PerformanceObserver' in window
    };
    
    console.log('Supported features:', features);
    return features;
  }

  /**
   * Check WebP support
   */
  supportsWebP() {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL('image/webp').indexOf('webp') !== -1;
  }

  /**
   * Initialize service worker for offline support
   */
  initServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then(registration => {
          console.log('SW registered:', registration);
        })
        .catch(error => {
          console.log('SW registration failed:', error);
        });
    }
  }

  /**
   * Setup performance monitoring
   */
  setupPerformanceMonitoring() {
    if ('PerformanceObserver' in window) {
      // Monitor Largest Contentful Paint
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        console.log('LCP:', lastEntry.startTime);
      });
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
      
      // Monitor First Input Delay
      const fidObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          console.log('FID:', entry.processingStart - entry.startTime);
        }
      });
      fidObserver.observe({ type: 'first-input', buffered: true });
    }
  }

  /**
   * Setup intersection observer for animations
   */
  setupIntersectionObserver() {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '50px'
      });
      
      // Observe elements that should animate on scroll
      document.querySelectorAll('.metric-card, .insight-card, .timeline-item').forEach(el => {
        observer.observe(el);
      });
    }
  }

  /**
   * Setup memory monitoring
   */
  setupMemoryMonitoring() {
    if ('memory' in performance) {
      setInterval(() => {
        const memory = performance.memory;
        const used = Math.round(memory.usedJSHeapSize / 1048576);
        const limit = Math.round(memory.jsHeapSizeLimit / 1048576);
        
        if (used / limit > 0.8) {
          console.warn(`High memory usage: ${used}MB / ${limit}MB`);
        }
      }, 30000); // Check every 30 seconds
    }
  }

  /**
   * Cleanup resources
   */
  cleanup() {
    // Remove event listeners
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('keydown', this.handleKeyboardShortcuts);
    
    // Clear timers
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
    }
    
    // Clear references
    this.elements = null;
    this.state = null;
  }

  /**
   * Update real-time data
   */
  startRealTimeUpdates() {
    if (this.state.hasResults) {
      this.updateTimer = setInterval(() => {
        // Update seconds lived in real-time
        const now = new Date();
        const diffMs = now - this.state.birthDate;
        const totalSeconds = Math.floor(diffMs / 1000);
        
        if (this.elements.totalSecondsEl) {
          this.elements.totalSecondsEl.textContent = this.formatNumber(totalSeconds);
        }
      }, 1000);
    }
  }

  /**
   * Stop real-time updates
   */
  stopRealTimeUpdates() {
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
      this.updateTimer = null;
    }
  }
}

// Initialize the calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  try {
    // Global error handler
    window.addEventListener('error', (event) => {
      console.error('Global error:', event.error);
    });
    
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
    });
    
    // Initialize the calculator
    const calculator = new ProfessionalAgeCalculator();
    
    // Make it globally accessible for debugging
    window.ageCalculator = calculator;
    
    console.log('Age Calculator initialized successfully');
    
  } catch (error) {
    console.error('Failed to initialize Age Calculator:', error);
    
    // Show fallback error message
    document.body.innerHTML = `
      <div style="
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100vh;
        background: #0a0a0f;
        color: white;
        font-family: Arial, sans-serif;
        text-align: center;
      ">
        <div>
          <h1>Oops! Something went wrong</h1>
          <p>Please refresh the page and try again.</p>
          <button onclick="location.reload()" style="
            background: #0ea5e9;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 8px;
            cursor: pointer;
            font-size: 16px;
            margin-top: 20px;
          ">Refresh Page</button>
        </div>
      </div>
    `;
  }
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ProfessionalAgeCalculator;
}