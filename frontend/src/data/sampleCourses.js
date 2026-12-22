// Sample course catalogue used when the backend is unreachable or has no
// courses yet, so the frontend can be built and demoed on its own.
// Shape matches the backend's CourseResponse, plus a `chapters` outline whose
// lesson titles match the text lessons in public/lessons/<course>/week-N.md.
// Each chapter is one week of 5 one-hour lessons (Monday to Friday).

const sampleCourses = [
  {
    id: 1,
    title: 'Python Programming',
    category: 'Programming',
    level: 'Beginner',
    duration: '8 weeks',
    totalLessons: 40,
    description: 'Learn Python from scratch: variables, control flow, functions, data structures, files and object-oriented programming, with hands-on exercises.',
    chapters: [
      { title: 'Week 1: Getting Started', lessons: ['Introduction to Python', 'Installing Python and VS Code', 'Your first program', 'Variables', 'Week 1 practice: personal info card'] },
      { title: 'Week 2: Numbers and Strings', lessons: ['Data types and type conversion', 'Numbers and math operators', 'Strings', 'String methods and f-strings', 'User input and a mini calculator'] },
      { title: 'Week 3: Making Decisions', lessons: ['Booleans and comparisons', 'if and else', 'elif and nested if', 'Logical operators', 'Week 3 practice: grade calculator'] },
      { title: 'Week 4: Loops', lessons: ['while loops', 'for loops and range()', 'break, continue and loop else', 'Nested loops and patterns', 'Week 4 practice: number guessing game'] },
      { title: 'Week 5: Lists and Tuples', lessons: ['Lists', 'List methods', 'Looping lists and list comprehensions', 'Tuples', 'Week 5 practice: to-do list'] },
      { title: 'Week 6: Sets, Dictionaries and Functions', lessons: ['Sets', 'Dictionaries', 'Looping and changing dictionaries', 'Writing functions', 'Function arguments and return values'] },
      { title: 'Week 7: Modules, Errors and Files', lessons: ['Scope and lambda functions', 'Modules: math, random and datetime', 'Handling errors with try and except', 'Reading files', 'Writing files'] },
      { title: 'Week 8: Classes and Final Project', lessons: ['Classes and objects', 'Methods and the __init__ constructor', 'Inheritance', 'Final project part 1: contact book', 'Final project part 2: finish and next steps'] }
    ],
  },
  {
    id: 2,
    title: 'C Programming Fundamentals',
    category: 'Programming',
    level: 'Beginner',
    duration: '6 weeks',
    totalLessons: 30,
    description: 'Master the foundations of programming with C: syntax, operators, arrays, strings, pointers, structures and memory management.',
    chapters: [
      { title: 'Week 1: Introduction to C', lessons: ['What is C?', 'Setting up GCC', 'Structure of a C program', 'Variables and data types', 'printf, scanf and format specifiers'] },
      { title: 'Week 2: Operators and Decisions', lessons: ['Arithmetic and assignment operators', 'Comparison and logical operators', 'if, else if and else', 'switch and break', 'Week 2 practice: simple calculator'] },
      { title: 'Week 3: Loops', lessons: ['while and do-while loops', 'for loops', 'break and continue', 'Nested loops and patterns', 'Week 3 practice: tables and prime numbers'] },
      { title: 'Week 4: Arrays and Strings', lessons: ['Arrays', 'Two-dimensional arrays', 'Strings', 'String functions', 'Week 4 practice: student marks report'] },
      { title: 'Week 5: Functions and Pointers', lessons: ['Functions', 'Parameters and return values', 'Recursion', 'Pointers explained', 'Pointers and arrays'] },
      { title: 'Week 6: Structures, Memory and Files', lessons: ['Structures', 'typedef and enums', 'malloc and free', 'File handling', 'Final project: student record system'] }
    ],
  },
  {
    id: 3,
    title: 'Java Programming',
    category: 'Programming',
    level: 'Intermediate',
    duration: '10 weeks',
    totalLessons: 50,
    description: 'Build solid Java skills: OOP principles, inheritance, interfaces, exceptions, collections and an introduction to multithreading.',
    chapters: [
      { title: 'Week 1: Getting Started with Java', lessons: ['Introduction to Java', 'JDK, JVM and JRE', 'Your first Java program', 'Variables and data types', 'Type casting and operators'] },
      { title: 'Week 2: Strings, Math and Input', lessons: ['Strings', 'String methods and StringBuilder', 'The Math class', 'Reading input with Scanner', 'Week 2 practice: BMI calculator'] },
      { title: 'Week 3: Control Flow', lessons: ['if, else and the ternary operator', 'switch', 'while and do-while loops', 'for and for-each loops', 'break, continue and practice'] },
      { title: 'Week 4: Arrays and Methods', lessons: ['Arrays', 'Multidimensional arrays', 'Methods', 'Method overloading', 'Recursion'] },
      { title: 'Week 5: Object-Oriented Programming', lessons: ['Classes and objects', 'Constructors', 'Encapsulation and access modifiers', 'static members and packages', 'Week 5 practice: bank account'] },
      { title: 'Week 6: Inheritance and Polymorphism', lessons: ['Inheritance', 'Method overriding and super', 'Polymorphism', 'Abstract classes', 'Interfaces'] },
      { title: 'Week 7: Enums, Exceptions and Wrappers', lessons: ['Enums', 'Exception handling', 'Custom exceptions', 'Wrapper classes and autoboxing', 'Date and time'] },
      { title: 'Week 8: Collections', lessons: ['ArrayList', 'LinkedList and iterators', 'HashMap', 'HashSet', 'Sorting with Comparable and Comparator'] },
      { title: 'Week 9: Modern Java', lessons: ['Generics', 'Lambda expressions', 'Streams', 'File I/O', 'Threads basics'] },
      { title: 'Week 10: Final Project: Library System', lessons: ['Planning the project', 'Model classes', 'The library service', 'The menu and testing', 'Review and next steps'] }
    ],
  },
  {
    id: 4,
    title: 'C++ Object-Oriented Programming',
    category: 'Programming',
    level: 'Intermediate',
    duration: '8 weeks',
    totalLessons: 40,
    description: 'Go beyond C with classes, constructors, operator overloading, templates and the Standard Template Library (STL).',
    chapters: [
      { title: 'Week 1: C++ Basics', lessons: ['Introduction to C++', 'Input and output with cout and cin', 'Variables and data types', 'Operators', 'Strings'] },
      { title: 'Week 2: Control Flow', lessons: ['if and else', 'switch', 'while and do-while loops', 'for loops', 'Week 2 practice: menu calculator'] },
      { title: 'Week 3: Arrays and Functions', lessons: ['Arrays', 'Functions', 'Function overloading and default arguments', 'Recursion', 'Week 3 practice: grade book'] },
      { title: 'Week 4: References and Pointers', lessons: ['References', 'Pointers', 'Pointers and arrays', 'new and delete', 'Week 4 practice: dynamic list'] },
      { title: 'Week 5: Classes and Objects', lessons: ['Classes and objects', 'Constructors and destructors', 'Encapsulation', 'static and const members', 'Week 5 practice: bank account class'] },
      { title: 'Week 6: Inheritance and Polymorphism', lessons: ['Inheritance', 'Access levels and multiple inheritance', 'Virtual functions', 'Abstract classes', 'Operator overloading'] },
      { title: 'Week 7: Templates and the STL', lessons: ['Templates', 'vector', 'map and set', 'Iterators and algorithms', 'Exceptions'] },
      { title: 'Week 8: Files and Final Project', lessons: ['File handling', 'Smart pointers', 'Final project part 1: inventory plan', 'Final project part 2: build it', 'Review and next steps'] }
    ],
  },
  {
    id: 5,
    title: 'Web Development with HTML, CSS & JavaScript',
    category: 'Web Development',
    level: 'Beginner',
    duration: '8 weeks',
    totalLessons: 40,
    description: 'Create responsive websites from scratch with semantic HTML, modern CSS (Flexbox and Grid) and interactive JavaScript.',
    chapters: [
      { title: 'Week 1: HTML Basics', lessons: ['How the web works', 'Your first HTML page', 'Headings, paragraphs and formatting', 'Links and images', 'Lists'] },
      { title: 'Week 2: More HTML', lessons: ['Tables', 'Forms', 'Input types and validation', 'Semantic HTML', 'Week 2 practice: profile page'] },
      { title: 'Week 3: CSS Basics', lessons: ['Introduction to CSS', 'Selectors', 'Colours and backgrounds', 'Text and fonts', 'The box model'] },
      { title: 'Week 4: CSS Layout', lessons: ['Display and position', 'Flexbox', 'Grid', 'Responsive design', 'Week 4 practice: landing page'] },
      { title: 'Week 5: JavaScript Basics', lessons: ['Introduction to JavaScript', 'Variables and data types', 'Operators', 'Conditions', 'Loops'] },
      { title: 'Week 6: Functions, Arrays and Objects', lessons: ['Functions', 'Arrays', 'Objects', 'Array methods', 'Week 6 practice: quiz logic'] },
      { title: 'Week 7: The DOM', lessons: ['Selecting elements', 'Changing content and styles', 'Events', 'Forms with JavaScript', 'Week 7 practice: to-do app'] },
      { title: 'Week 8: APIs and Final Project', lessons: ['localStorage', 'Fetching data from APIs', 'Final project part 1: plan', 'Final project part 2: build', 'Publishing your website'] }
    ],
  },
  {
    id: 6,
    title: 'React for Beginners',
    category: 'Web Development',
    level: 'Intermediate',
    duration: '6 weeks',
    totalLessons: 30,
    description: 'Build modern single-page apps with React: components, props, state, hooks, routing and talking to a backend API.',
    chapters: [
      { title: 'Week 1: Getting Started with React', lessons: ['What is React?', 'Setting up a React project', 'JSX', 'Components', 'Props'] },
      { title: 'Week 2: Interactivity', lessons: ['Handling events', 'State with useState', 'Conditional rendering', 'Lists and keys', 'Week 2 practice: like counter cards'] },
      { title: 'Week 3: Forms and Styling', lessons: ['Controlled forms', 'Form validation', 'Styling React apps', 'Lifting state up', 'Week 3 practice: to-do app'] },
      { title: 'Week 4: Effects and Data', lessons: ['useEffect', 'Fetching data', 'Loading and error states', 'useRef', 'Week 4 practice: user directory'] },
      { title: 'Week 5: Routing and Shared State', lessons: ['React Router', 'Route parameters and navigation', 'Context API', 'Custom hooks', 'useReducer'] },
      { title: 'Week 6: Final Project and Deployment', lessons: ['Final project part 1: plan', 'Final project part 2: components', 'Final project part 3: data and state', 'Final project part 4: polish', 'Deploying your app'] }
    ],
  },
  {
    id: 7,
    title: 'SQL & Database Design',
    category: 'Database',
    level: 'Beginner',
    duration: '5 weeks',
    totalLessons: 25,
    description: 'Learn to design relational databases and query them with SQL: SELECT, JOINs, grouping, indexes and normalisation.',
    chapters: [
      { title: 'Week 1: SQL Basics', lessons: ['What is a database?', 'Creating tables and data types', 'INSERT', 'SELECT', 'WHERE'] },
      { title: 'Week 2: Filtering and Changing Data', lessons: ['AND, OR and NOT', 'IN, BETWEEN and LIKE', 'ORDER BY and LIMIT', 'UPDATE and DELETE', 'NULL values'] },
      { title: 'Week 3: Aggregates and Grouping', lessons: ['Aggregate functions', 'GROUP BY', 'HAVING', 'Aliases and DISTINCT', 'Week 3 practice: sales report'] },
      { title: 'Week 4: Joins and Subqueries', lessons: ['Keys and relationships', 'INNER JOIN', 'LEFT and RIGHT JOIN', 'Subqueries', 'Week 4 practice: school database queries'] },
      { title: 'Week 5: Database Design', lessons: ['Constraints', 'Normalisation', 'Indexes', 'Views and transactions', 'Final project: library database'] }
    ],
  },
  {
    id: 8,
    title: 'Data Science with Python',
    category: 'Data Science',
    level: 'Advanced',
    duration: '10 weeks',
    totalLessons: 50,
    description: 'Analyse and visualise real datasets with NumPy, Pandas and Matplotlib, and build your first machine-learning models.',
    chapters: [
      { title: 'Week 1: Setup and Python Refresher', lessons: ['What is data science?', 'Setting up Jupyter', 'Python refresher: data types and collections', 'Python refresher: functions and comprehensions', 'Working with CSV files'] },
      { title: 'Week 2: NumPy', lessons: ['NumPy arrays', 'Indexing and slicing', 'Array operations and broadcasting', 'Statistics with NumPy', 'Week 2 practice: exam scores'] },
      { title: 'Week 3: Pandas Basics', lessons: ['Pandas Series', 'DataFrames', 'Reading data', 'Selecting and filtering', 'Week 3 practice: exploring a dataset'] },
      { title: 'Week 4: Data Wrangling', lessons: ['Missing data', 'Duplicates and data types', 'Transforming columns', 'Merging DataFrames', 'Week 4 practice: cleaning a messy file'] },
      { title: 'Week 5: Grouping and Time Series', lessons: ['groupby', 'Pivot tables', 'Dates and time series', 'Text data', 'Week 5 practice: sales analysis'] },
      { title: 'Week 6: Visualisation', lessons: ['Matplotlib basics', 'Choosing chart types', 'Subplots and styling', 'Seaborn', 'Charts that tell a story'] },
      { title: 'Week 7: Statistics', lessons: ['Descriptive statistics', 'Distributions', 'Correlation', 'Sampling and hypothesis testing', 'Week 7 practice: exploratory analysis'] },
      { title: 'Week 8: Machine Learning Basics', lessons: ['What is machine learning?', 'The scikit-learn workflow', 'Train and test split', 'Linear regression', 'Evaluating regression models'] },
      { title: 'Week 9: Classification and Clustering', lessons: ['Logistic regression', 'Decision trees', 'Classification metrics', 'Feature engineering and scaling', 'Clustering with k-means'] },
      { title: 'Week 10: Final Project', lessons: ['Final project part 1: question and data', 'Final project part 2: cleaning and EDA', 'Final project part 3: modelling', 'Final project part 4: improving the model', 'Final project part 5: presenting results'] }
    ],
  },
];

export function getSampleCourse(id) {
  return sampleCourses.find(c => String(c.id) === String(id)) || null;
}

export default sampleCourses;
