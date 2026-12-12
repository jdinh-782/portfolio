export interface Entry {
  title: string;
  organization: string;
  href: string;
  dates: string;
  description: string;
}

export interface Stop {
  id: string;
  city: string;
  lat: number;
  lng: number;
  entries: Entry[];
}

// One stop per exact location, so jobs in the same city share a pin; nearby
// cities get their own. List stops oldest first; the page shows them newest first.
export const stops: Stop[] = [
  {
    id: "tokyo",
    city: "Tokyo, Japan",
    lat: 35.68,
    lng: 139.69,
    entries: [],
  },
  {
    id: "seoul",
    city: "Seoul, South Korea",
    lat: 37.57,
    lng: 126.98,
    entries: [],
  },
  {
    id: "taipei",
    city: "Taipei, Taiwan",
    lat: 25.04,
    lng: 121.56,
    entries: [],
  },
  {
    id: "da-nang",
    city: "Da Nang, Vietnam",
    lat: 16.07,
    lng: 108.21,
    entries: [],
  },
  {
    id: "ho-chi-minh-city",
    city: "Ho Chi Minh City, Vietnam",
    lat: 10.82,
    lng: 106.63,
    entries: [],
  },
  {
    id: "seattle",
    city: "Seattle, Washington",
    lat: 47.60,
    lng: -122.33,
    entries: [],
  },
  {
    id: "atlanta",
    city: "Atlanta, Georgia",
    lat: 33.75,
    lng: -84.39,
    entries: [
      {
        title: "M.S. Computer Science",
        organization: "Georgia Institute of Technology",
        href: "https://www.gatech.edu/",
        dates: "August 2024 - December 2027",
        description: "Specialization in Human-Computer Interaction with a focus in modern artificial intelligence.",
      },
    ],
  },
  {
    id: "jersey-city",
    city: "Jersey City, New Jersey",
    lat: 40.72,
    lng: -74.04,
    entries: [
      {
        title: "Software Engineer Program Intern",
        organization: "JPMorgan Chase",
        href: "https://www.jpmorganchase.com/",
        dates: "June 2022 - August 2022",
        description:
          "I built React dashboards and Tableau reports showing how business clients used internal and external platforms and what that usage cost. I also automated usage and cost tracking across 1,000+ services, saving up to 20 hours a week, and prototyped a JavaScript analytics SDK for my capstone.",
      },
    ],
  },
  {
    id: "new-york",
    city: "New York, New York",
    lat: 40.71,
    lng: -74.00,
    entries: [],
  },
  {
    id: "san-diego",
    city: "San Diego, California",
    lat: 32.71,
    lng: -117.16,
    entries: [],
  },
  {
    id: "irvine",
    city: "Irvine, California",
    lat: 33.68,
    lng: -117.83,
    entries: [
      {
        title: "B.S. Computer Science",
        organization: "University of California, Irvine",
        href: "https://uci.edu/",
        dates: "August 2021 - June 2023",
        description: "Specialization in Intelligent Systems with an emphasis in data science and engineering.",
      },
      {
        title: "Student Course Programmer",
        organization: "UCI Disability Services Center",
        href: "https://dsc.uci.edu/",
        dates: "January 2022 - April 2022",
        description: "I helped students plan their courses and map out career paths in computer science. I also ran structured tutoring sessions, working with each student to find their strengths and the topics that needed more practice.",
      },
    ],
  },
  {
    id: "los-angeles",
    city: "Los Angeles, California",
    lat: 34.05,
    lng: -118.24,
    entries: [
      {
        title: "Senior Applications Developer",
        organization: "UPS Capital",
        href: "https://upscapital.com/",
        dates: "September 2026 - Now",
        description:
          "I own the architecture, development and deployment of 10+ applications for products that protect $100M+ in high-value shipments. I led the modernization of our export-filing system, and run our Azure pipelines and deployments. My docs and onboarding standards cut new-developer ramp-up from 6 months to 8 weeks.",
      },
      {
        title: "Applications Developer",
        organization: "UPS Capital",
        href: "https://upscapital.com/",
        dates: "June 2023 - September 2026",
        description:
          "I shipped Parcel Pro Webhooks end to end, a service that handles 10,000+ order updates a day, with a live Angular dashboard for tracking shipments. I also built a C#/.NET service that scores delivery risk for 50,000+ addresses a month, rebuilt the Claims front end and created a customer rewards portal.",
      },
      {
        title: "Software Consultant",
        organization: "Polystack Digital",
        href: "https://www.polystackdigital.com/",
        dates: "January 2026 - Now",
        description:
          "I help small businesses and early-stage founders go from an idea to a live web app, in 3 weeks on average. Clients get an interactive demo within 5 days of our first meeting, and save $2,500+ a year on servicing and hosting. Custom AI agents for scaffolding, refactoring and QA cut my development time by 30%.",
      },
    ],
  }
];
