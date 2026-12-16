// ===== 1. Project : 프로젝트 하나의 정보와 규칙 =====
class Project {
    constructor(title, start, end, tags, description, link) {
        // 규칙 1: 제목이 비어 있으면 만들지 않는다
        if (title.trim() === '') {
            throw new Error('제목이 비어 있는 프로젝트는 등록할 수 없습니다.');
        }
        // 규칙 2: 종료일이 시작일보다 빠르면 만들지 않는다 ("2026-03" 형식은 글자 비교로 날짜 비교 가능)
        if (end !== '' && end < start) {
            throw new Error(`${title}: 종료일이 시작일보다 빠릅니다.`);
        }
        this.title = title;
        this.start = start;
        this.end = end;            // 진행 중이면 ''
        this.tags = tags;
        this.description = description;
        this.link = link;
    }

    hasTag(tag) {
        return this.tags.includes(tag);
    }

    includesKeyword(keyword) {
        const text = (this.title + ' ' + this.description + ' ' + this.tags.join(' ')).toLowerCase();
        return text.includes(keyword.toLowerCase());
    }

    getPeriod() {
        return `${this.start} ~ ${this.end === '' ? '진행 중' : this.end}`;
    }
}

// ===== 2. ProjectList : 원본 목록 관리 =====
class ProjectList {
    constructor() {
        this.projects = [];
    }

    add(project) {
        this.projects.push(project);
    }

    getAllTags() {
        const tags = [];
        for (const project of this.projects) {
            for (const tag of project.tags) {
                if (!tags.includes(tag)) tags.push(tag);
            }
        }
        return tags;
    }

    // filter()는 새 배열을 만들기 때문에 원본(this.projects)은 바뀌지 않는다
    search(filter) {
        return this.projects.filter(project => filter.check(project));
    }
}

// ===== 3. Filter : 검색 조건 관리 =====
class Filter {
    constructor(allTags) {
        this.allTags = allTags;
        this.tag = '전체';
        this.keyword = '';
    }

    // 규칙 3: 없는 태그로 바꾸라는 요청은 거부하고, 기존 태그를 그대로 둔다
    setTag(tag) {
        if (tag !== '전체' && !this.allTags.includes(tag)) {
            console.warn(`없는 태그라서 무시합니다: ${tag}`);
            return false;
        }
        this.tag = tag;
        return true;
    }

    setKeyword(keyword) {
        this.keyword = keyword.trim();
    }

    reset() {
        this.tag = '전체';
        this.keyword = '';
    }

    check(project) {
        const tagOk = this.tag === '전체' || project.hasTag(this.tag);
        const keywordOk = this.keyword === '' || project.includesKeyword(this.keyword);
        return tagOk && keywordOk;
    }
}

// ===== 4. ProjectView : 화면에 그리기 =====
class ProjectView {
    constructor(listElement, tagElement) {
        this.listElement = listElement;
        this.tagElement = tagElement;
    }

    showTags(tags, selectedTag) {
        const allButtons = ['전체', ...tags];
        this.tagElement.innerHTML = allButtons.map(tag =>
            `<button type="button" class="tag-btn ${tag === selectedTag ? 'active' : ''}" data-tag="${tag}">${tag}</button>`
        ).join('');
    }

    showProjects(projects) {
        if (projects.length === 0) {
            this.listElement.innerHTML = '<p class="empty-message">검색 결과가 없습니다.</p>';
            return;
        }
        this.listElement.innerHTML = projects.map(project => `
            <article class="project">
                <h3>${project.title}</h3>
                <p class="project-meta">${project.getPeriod()}</p>
                <p>${project.description}</p>
                <p class="tags">${project.tags.map(tag => `<span>${tag}</span>`).join('')}</p>
                ${project.link ? `<a href="${project.link}" target="_blank" class="external-link">Repository →</a>` : ''}
            </article>
        `).join('');
    }
}

// ===== 5. 데이터 (새 프로젝트는 여기에만 추가) =====
const projectData = [
    {
        title: 'EcoBridge-6PPDQ',
        start: '2026-06', end: '2026-09',
        tags: ['Python', 'FastAPI', 'PostgreSQL'],
        description: '공공 데이터 기반 타이어 유래 독성물질(6PPD-Q) 하천 유입 위험 조기경보 시스템',
        link: 'https://github.com/Jongwon-J/Python-R-6PPD-Q-',
    },
    {
        title: 'Onestop 대실 시스템 2.0',
        start: '2026-03', end: '2026-06',
        tags: ['React', 'Express', 'SQLite'],
        description: '한국외국어대학교 글로벌캠퍼스 시설 대실 웹 서비스',
        link: 'https://github.com/contrailgo/Onestop1',
    },

    {
        title: 'Personal Portfolio Website',
        start: '2026-09', end: '',
        tags: ['HTML', 'CSS', 'JavaScript'],
        description: 'GitHub Pages로 배포한 개인 포트폴리오 (객체지향 JS로 프로젝트 목록 관리)',
        link: 'https://github.com/skkzoxo/portfolio',
    },
];

// ===== 6. 객체 만들고 연결하기 =====
const projectList = new ProjectList();
for (const d of projectData) {
    try {
        projectList.add(new Project(d.title, d.start, d.end, d.tags, d.description, d.link));
    } catch (error) {
        console.warn(error.message);     // 잘못된 항목만 빼고 나머지는 정상 표시
    }
}

const filter = new Filter(projectList.getAllTags());
const view = new ProjectView(
    document.getElementById('project-list'),
    document.getElementById('tag-buttons')
);

function update() {
    view.showTags(projectList.getAllTags(), filter.tag);
    view.showProjects(projectList.search(filter));
}

document.getElementById('tag-buttons').addEventListener('click', event => {
    if (event.target.dataset.tag) {
        filter.setTag(event.target.dataset.tag);
        update();
    }
});

const searchInput = document.getElementById('project-search');
searchInput.addEventListener('input', () => {
    filter.setKeyword(searchInput.value);
    update();
});

document.getElementById('reset-button').addEventListener('click', () => {
    filter.reset();
    searchInput.value = '';
    update();
});

update();
