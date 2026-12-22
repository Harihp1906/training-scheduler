// Cover art themes for courses without an uploaded thumbnail.
// Each theme: gradient colours, a short tag, a file name and a code snippet
// in that course's language, rendered as a mini editor window.

const THEMES = {
  python: {
    tag: 'Python', file: 'hello.py', from: '#2b5b84', to: '#3776ab', accent: '#ffd43b',
    code: [
      'def greet(name):',
      '    return f"Hello, {name}!"',
      '',
      'for student in class_list:',
      '    print(greet(student))',
    ],
  },
  csharp: {
    tag: 'C#', file: 'Program.cs', from: '#5b2a86', to: '#8e44ad', accent: '#e0b3ff',
    code: [
      'class Program {',
      '  static void Main() {',
      '    var name = "Student";',
      '    Console.WriteLine($"Hi {name}");',
      '  }',
      '}',
    ],
  },
  java: {
    variant: 'uml',
    classes: [
      { name: 'Animal', fields: ['- name: String', '+ speak(): void'] },
      { name: 'Dog', fields: ['+ speak()'] },
      { name: 'Cat', fields: ['+ speak()'] },
    ],
    tag: 'Java', file: 'Main.java', from: '#b3541e', to: '#e76f00', accent: '#ffd8a8',
    code: [
      'public class Main {',
      '  public static void main(String[] a) {',
      '    System.out.println("Hello, Java!");',
      '  }',
      '}',
    ],
  },
  cpp: {
    tag: 'C++', file: 'main.cpp', from: '#00427a', to: '#00599c', accent: '#9fd3ff',
    code: [
      '#include <iostream>',
      'int main() {',
      '  std::vector<int> v{1, 2, 3};',
      '  for (int x : v) std::cout << x;',
      '  return 0;',
      '}',
    ],
  },
  c: {
    variant: 'terminal',
    tag: 'C', file: 'bash — main.c', from: '#283593', to: '#3f51b5', accent: '#c5cae9',
    terminal: [
      ['$ ', 'gcc main.c -o hello'],
      ['$ ', './hello'],
      ['', 'Hello, World!'],
      ['$ ', 'echo "pointers next 🚀"'],
      ['', 'pointers next 🚀'],
    ],
    code: [
      '#include <stdio.h>',
      '',
      'int main() {',
      '  printf("Hello, World!\\n");',
      '  return 0;',
      '}',
    ],
  },
  react: {
    variant: 'atom',
    chips: ['<App />', '<Navbar />', '<CourseList />', 'useState'],
    tag: 'React', file: 'App.jsx', from: '#0f3d4c', to: '#13708a', accent: '#61dafb',
    code: [
      'function App() {',
      '  const [count, setCount] = useState(0);',
      '  return (',
      '    <button onClick={() => setCount(count + 1)}>',
      '      Clicked {count} times',
      '    </button>',
      '  );',
      '}',
    ],
  },
  web: {
    variant: 'browser',
    url: 'my-first-site.dev',
    tag: 'Web', file: 'index.html', from: '#c2410c', to: '#ea580c', accent: '#fed7aa',
    code: [
      '<section class="hero">',
      '  <h1>My first website</h1>',
      '  <button id="go">Start</button>',
      '</section>',
      '<script>',
      '  go.onclick = () => alert("Hi!");',
      '</script>',
    ],
  },
  sql: {
    variant: 'table',
    columns: ['name', 'course', 'score'],
    rows: [
      ['Asha', 'Python', 96],
      ['Ravi', 'Java', 91],
      ['Meera', 'SQL', 88],
      ['Karan', 'React', 84],
    ],
    tag: 'SQL', file: 'query.sql', from: '#0e5e6f', to: '#118a7e', accent: '#a7f3d0',
    code: [
      'SELECT name, score',
      'FROM students',
      'WHERE score > 90',
      'ORDER BY score DESC;',
    ],
  },
  data: {
    variant: 'chart',
    bars: [42, 68, 55, 86, 74, 95],
    tag: 'Data', file: 'analysis.py', from: '#4c1d95', to: '#6d28d9', accent: '#ddd6fe',
    code: [
      'import pandas as pd',
      '',
      'df = pd.read_csv("results.csv")',
      'top = df.groupby("course").mean()',
      'top.plot(kind="bar")',
    ],
  },
  default: {
    variant: 'checklist',
    tag: 'Course', file: 'learn.md', from: '#2d6a4f', to: '#40916c', accent: '#b7e4c7',
    code: [
      '# Your learning plan',
      '- Watch the lessons',
      '- Practise with quizzes',
      '- Pass the final exam',
      '- Get certified 🎓',
    ],
  },
};

// Order matters: more specific names first (C# and C++ before C).
const TITLE_RULES = [
  [/c#|\.net|csharp/i, 'csharp'],
  [/c\+\+/i, 'cpp'],
  [/data science|machine learning|pandas/i, 'data'],
  [/python/i, 'python'],
  [/java(?!script)/i, 'java'],
  [/react/i, 'react'],
  [/sql|database/i, 'sql'],
  [/html|css|javascript|web/i, 'web'],
  [/^c\b|\bc programming/i, 'c'],
];

const CATEGORY_RULES = {
  'Web Development': 'web',
  'Database': 'sql',
  'Data Science': 'data',
};

export function getCourseCover(course) {
  const title = course?.title || '';
  const hit = TITLE_RULES.find(([re]) => re.test(title));
  const key = hit ? hit[1] : CATEGORY_RULES[course?.category] || 'default';
  return { ...THEMES[key], key };
}
