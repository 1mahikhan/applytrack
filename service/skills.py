import re

# skill name -> the ways it is usually written in a posting or a resume
SKILLS = {
    "Python": ["python"],
    "Java": ["java"],
    "JavaScript": ["javascript", "js", "es6"],
    "TypeScript": ["typescript"],
    "C++": ["c++", "cpp"],
    "C#": ["c#", "csharp"],
    "Go": ["golang"],
    "Rust": ["rust"],
    "Kotlin": ["kotlin"],
    "Swift": ["swift"],
    "Ruby": ["ruby"],
    "PHP": ["php"],
    "Scala": ["scala"],
    "MATLAB": ["matlab"],
    "SQL": ["sql"],
    "HTML": ["html", "html5"],
    "CSS": ["css", "css3"],
    "Bash": ["bash", "shell scripting"],
    "React": ["react", "react.js", "reactjs"],
    "Next.js": ["next.js", "nextjs"],
    "Angular": ["angular"],
    "Vue": ["vue", "vue.js", "vuejs"],
    "Tailwind CSS": ["tailwind"],
    "Node.js": ["node.js", "nodejs"],
    "Express": ["express.js", "expressjs"],
    "Django": ["django"],
    "Flask": ["flask"],
    "FastAPI": ["fastapi"],
    "Spring Boot": ["spring boot"],
    ".NET": [".net", "asp.net", "dotnet"],
    "GraphQL": ["graphql"],
    "REST APIs": ["rest api", "rest apis", "restful"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MySQL": ["mysql"],
    "MongoDB": ["mongodb", "mongo"],
    "Redis": ["redis"],
    "SQLite": ["sqlite"],
    "Prisma": ["prisma"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "scikit-learn": ["scikit-learn", "sklearn"],
    "TensorFlow": ["tensorflow"],
    "PyTorch": ["pytorch"],
    "Machine Learning": ["machine learning"],
    "Deep Learning": ["deep learning"],
    "NLP": ["nlp", "natural language processing"],
    "Data Analysis": ["data analysis"],
    "Statistics": ["statistics"],
    "Excel": ["microsoft excel", "ms excel", "excel spreadsheets"],
    "Tableau": ["tableau"],
    "Power BI": ["power bi"],
    "Spark": ["spark", "pyspark"],
    "Hadoop": ["hadoop"],
    "Airflow": ["airflow"],
    "AWS": ["aws", "amazon web services"],
    "Azure": ["azure"],
    "Google Cloud": ["gcp", "google cloud"],
    "Docker": ["docker"],
    "Kubernetes": ["kubernetes", "k8s"],
    "Terraform": ["terraform"],
    "CI/CD": ["ci/cd", "continuous integration"],
    "GitHub Actions": ["github actions"],
    "Jenkins": ["jenkins"],
    "Git": ["git"],
    "Linux": ["linux"],
    "Agile": ["agile", "scrum"],
    "Jira": ["jira"],
    "Unit Testing": ["unit testing", "unit tests"],
    "Jest": ["jest"],
    "pytest": ["pytest"],
    "Selenium": ["selenium"],
    "Figma": ["figma"],
    "iOS": ["ios"],
    "Android": ["android"],
    "React Native": ["react native"],
    "Flutter": ["flutter"],
    "Microservices": ["microservices"],
    "Distributed Systems": ["distributed systems"],
    "Data Structures": ["data structures"],
    "Algorithms": ["algorithms"],
    "Object-Oriented Programming": ["object-oriented", "object oriented", "oop"],
    "Security": ["cybersecurity", "application security"],
}


def make_pattern(aliases: list[str]) -> re.Pattern:
    options = "|".join(re.escape(alias) for alias in aliases)
    # the lookarounds stop "java" matching inside "javascript" and "c" inside "c++"
    return re.compile(rf"(?<![\w+#.])(?:{options})(?![\w+#])", re.IGNORECASE)


PATTERNS = {name: make_pattern(aliases) for name, aliases in SKILLS.items()}


def find_skills(text: str) -> list[str]:
    return [name for name, pattern in PATTERNS.items() if pattern.search(text)]


def compare_skills(resume_text: str, job_text: str) -> tuple[list[str], list[str]]:
    resume_skills = set(find_skills(resume_text))
    job_skills = find_skills(job_text)
    matched = [skill for skill in job_skills if skill in resume_skills]
    missing = [skill for skill in job_skills if skill not in resume_skills]
    return matched, missing
