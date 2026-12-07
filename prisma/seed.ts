import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const doctors = [
  {
    slug: "mohamed-mhiri",
    name: "Dr. Mohamed Mhiri",
    role: "Co-Founder, Hair Transplant Surgeon",
    image: "http://localhost:3000/figma/doctor-mhiri.png",
    bio: "Dr. Mohamed Mhiri is co-founder of Misk Hair Clinics. He focuses on Sapphire FUE, natural hairline design, and long-term donor planning for international patients in Sousse.",
    languages: ["English", "French", "Arabic"],
    education: ["Faculty of Medicine – Medical Doctor"],
    certifications: ["Hair Transplant Practitioner Certificate"],
    experience: [
      {
        years: "2018–Present",
        title: "Co-Founder / Medical Director / Hair Transplant Surgeon",
        org: "Misk Hair Clinics",
      },
    ],
    expertise: ["Sapphire FUE", "DHI", "Natural Hairline Design", "Donor Area Analysis"],
    interests: ["Surgical Planning", "International patient care"],
    memberships: ["World FUE Institute"],
    sortOrder: 1,
  },
  {
    slug: "mahdi-souki",
    name: "Dr. Mahdi Souki",
    role: "Co-Founder, Hair Transplant Surgeon",
    image: "http://localhost:3000/figma/doctor-mahdi.png",
    bio: "Dr. Mahdi Souki is co-founder of Misk Hair Clinics and a hair transplant surgeon focused on natural hairline design, Sapphire FUE, and DHI.",
    languages: ["English", "French", "Arabic"],
    education: ["Faculty of Medicine – Medical Doctor"],
    certifications: ["Hair Transplant Practitioner Certificate"],
    experience: [
      { years: "2018–Present", title: "Co-Founder / Hair Transplant Surgeon", org: "Misk Hair Clinics" },
    ],
    expertise: ["Sapphire FUE", "DHI", "Hairline Design", "Facial Hair Transplant"],
    interests: ["Natural density planning", "International patient care"],
    memberships: ["World FUE Institute"],
    sortOrder: 2,
  },
  {
    slug: "omar-mechi",
    name: "Dr. Omar Mechi",
    role: "Hair Transplant Surgeon",
    image: "http://localhost:3000/figma/doctor-omar.png",
    bio: "Dr. Omar Mechi focuses on Sapphire FUE and DHI procedures, donor management, and post-operative follow-up.",
    languages: ["English", "Arabic"],
    education: ["Faculty of Medicine – Medical Doctor"],
    certifications: ["Hair Transplant Practitioner Certificate"],
    experience: [{ years: "Present", title: "Hair Transplant Surgeon", org: "Misk Hair Clinics" }],
    expertise: ["Sapphire FUE", "DHI", "Crown restoration"],
    interests: ["Graft survival", "Aftercare protocols"],
    memberships: [],
    sortOrder: 3,
  },
  {
    slug: "ali-othman",
    name: "Dr. Ali Othman",
    role: "Hair Transplant Surgeon",
    image: "http://localhost:3000/figma/doctor-ali.png",
    bio: "Dr. Ali Othman performs hair transplant surgery with attention to hairline aesthetics, density planning, and local anaesthesia protocols.",
    languages: ["English", "Arabic", "French"],
    education: ["Faculty of Medicine – Medical Doctor"],
    certifications: ["Hair Transplant Practitioner Certificate"],
    experience: [{ years: "Present", title: "Hair Transplant Surgeon", org: "Misk Hair Clinics" }],
    expertise: ["FUE", "Hairline design", "Needle-free anaesthesia"],
    interests: ["Patient comfort", "Natural results"],
    memberships: [],
    sortOrder: 4,
  },
  {
    slug: "fakhri-dhouibi",
    name: "Dr. Fakhri Dhouibi",
    role: "Hair Transplant Surgeon",
    image: "http://localhost:3000/figma/doctor-fakhri.png",
    bio: "Dr. Fakhri Dhouibi supports full hairline rebuilds, crown work, and combined facial hair procedures.",
    languages: ["English", "Arabic", "French"],
    education: ["Faculty of Medicine – Medical Doctor"],
    certifications: ["Hair Transplant Practitioner Certificate"],
    experience: [{ years: "Present", title: "Hair Transplant Surgeon", org: "Misk Hair Clinics" }],
    expertise: ["Sapphire FUE", "Beard transplant", "Crown coverage"],
    interests: ["True™ Philosophy", "Density mapping"],
    memberships: [],
    sortOrder: 5,
  },
];

const posts = [
  {
    slug: "msm-for-hair-growth",
    title: "MSM for Hair Growth, Does It Actually Work?",
    image: "http://localhost:3000/images/blog-msm.jpg",
    date: "2024-09-03",
    author: "Dr. Fakhri Dhouibi MD",
    excerpt:
      "MSM has become a common ingredient in hair supplements. We look at the chemistry, the claims, and what the evidence actually shows.",
    readTime: "6 min read",
    body: `MSM has become a common ingredient in hair supplements. We look at the chemistry, the claims, and what the evidence actually shows.

## What is MSM?

Methylsulfonylmethane is an organic sulfur-containing compound. Small amounts occur in food and in the body. Concentrated MSM is sold as a supplement.

## What the evidence shows

When the hairline is receding, restoring lost follicles with surgery or supporting remaining hair medically is the current path — not waiting on a supplement.`,
  },
  {
    slug: "can-birth-control-cause-hair-loss",
    title: "Can Birth Control Cause Hair Loss?",
    image: "http://localhost:3000/images/blog-1.jpg",
    date: "2024-08-12",
    author: "Misk Hair Clinics",
    excerpt: "Hormonal contraception can shift the hair cycle. Here is how to tell telogen effluvium from pattern loss.",
    readTime: "4 min read",
    body: "Hormonal contraception can shift the hair cycle. Telogen effluvium after a hormone change is often temporary. Pattern loss is different and may need a surgical plan once the pattern is stable.",
  },
  {
    slug: "how-many-hairs-on-the-human-head",
    title: "How Many Hairs Are on the Human Head?",
    image: "http://localhost:3000/images/blog-2.jpg",
    date: "2024-08-02",
    author: "Misk Hair Clinics",
    excerpt: "Density varies by hair type. Understanding typical counts helps you read graft plans more clearly.",
    readTime: "3 min read",
    body: "Density varies by hair type. Typical scalp counts help patients read graft plans: a session of 3,000–4,000 grafts is a reconstruction of a thinning zone, not a full head of hair.",
  },
  {
    slug: "stem-cell-therapy-for-hair-loss",
    title: "Stem Cell Therapy for Hair Loss: What's Next?",
    image: "http://localhost:3000/images/blog-3.jpg",
    date: "2024-07-21",
    author: "Misk Hair Clinics",
    excerpt: "What is actually available today versus what is still in research, and how it compares with FUE.",
    readTime: "5 min read",
    body: "Most advertised stem-cell hair treatments are still experimental. FUE relocates your own follicles today. That is the difference between a clinic claim and a procedure with a 12-month result you can photograph.",
  },
  {
    slug: "what-is-inside-hair",
    title: "What Is Inside Hair? The Structure of a Single Strand Explained",
    image: "http://localhost:3000/images/blog-4.jpg",
    date: "2024-07-09",
    author: "Misk Hair Clinics",
    excerpt: "Cuticle, cortex, and medulla — and why that anatomy matters when grafts are placed.",
    readTime: "4 min read",
    body: "Cuticle, cortex, and medulla make up a strand. Grafts are living follicles, not strands. Angle and depth at placement decide whether that follicle grows in a way that matches neighbouring hair.",
  },
  {
    slug: "raspberry-oil-benefits",
    title: "Raspberry Oil Benefits for Hair: What This Antioxidant Actually Does",
    image: "http://localhost:3000/images/blog-5.jpg",
    date: "2024-06-28",
    author: "Misk Hair Clinics",
    excerpt: "A look at topical oils, scalp barrier, and the difference between cosmetic shine and growth.",
    readTime: "3 min read",
    body: "Topical oils can support the scalp barrier and cosmetic shine. They do not relocate follicles. For pattern loss, the plan is still medical therapy, surgery, or both.",
  },
];

const reviews = [
  { name: "DV On", source: "Google", text: "I had my hair transplant at Misk Hair Clinics in Tunisia. Everything was professional from start to finish." },
  { name: "Gabriel Selyem", source: "Trustpilot", text: "I recently had a beard transplant at Misk Hair Clinics. 5700 grafts and a very natural result." },
  { name: "Oleksandr Baby", source: "Trustpilot", text: "I had a transplant at this clinic. Everything went well, and after 3 days I was already comfortable." },
  { name: "Ishiki Ryoung", source: "Trustpilot", text: "An amazing clinic. I had my hair transplant at Misk Hair Clinics in Tunisia." },
  { name: "Riley Larmor", source: "Google", text: "I had a great experience with Misk Hair Clinics from start to finish." },
  { name: "Aman Parma", source: "Google", text: "Great experience with Misk Hair Clinics from start to finish. The staff were professional." },
  { name: "József Majtár", source: "Google", text: "I had my hair transplant at Misk Hair Clinics and so far the result looks natural." },
  { name: "M.J.", source: "Trustpilot", text: "Great experience and professional care at Misk Hair Clinics." },
];

const faqs: { category: string; question: string; answer: string }[] = [
  { category: "home", question: "Will my hair transplant result look natural?", answer: "When hairline design, graft angle, and density are planned around your face and donor area, the result should read as your own hair." },
  { category: "home", question: "Do I have to shave my whole head?", answer: "Not always. A full shave makes larger sessions easier, but unshaven or long-FUE options exist when your case allows it." },
  { category: "home", question: "What if I don't have enough donor hair?", answer: "A frank consultation looks at donor density before anyone books a flight. If you are not a suitable candidate, the clinic should say so." },
  { category: "home", question: "What happens if something goes wrong after I fly home?", answer: "Aftercare continues for 12 months with remote photo check-ins and a named medical team to contact." },
  { category: "home", question: "Will my existing hair keep thinning?", answer: "Transplanted follicles are typically resistant to DHT, but native hair can still thin. Planning includes medical options." },
  { category: "home", question: "Which doctor actually performs the surgery?", answer: "Hairline design and key surgical steps are performed by named surgeons. You know who is responsible before the operation day." },
  { category: "general", question: "Why should I choose Tunisia for a hair transplant?", answer: "Tunisia combines surgical volume, favourable exchange rates, and all-inclusive packages at doctor-led clinics." },
  { category: "general", question: "Who performs hair transplant surgery?", answer: "At Misk Hair Clinics, named medical doctors perform hairline design and the operation." },
  { category: "general", question: "Who is a candidate for hair transplant surgery?", answer: "An adult with stable pattern hair loss, a healthy donor area, and expectations grounded in what surgery can deliver." },
  { category: "general", question: "What's FUE?", answer: "Follicular Unit Extraction removes individual grafts from the donor area with a micro-punch and places them where hair is thinning." },
  { category: "general", question: "What's DHI?", answer: "Direct Hair Implantation places grafts with an implanter pen, which can help control angle and reduce time outside the body." },
  { category: "pre-operation", question: "Are you awake during hair transplant surgery?", answer: "Yes. The procedure is performed under local anaesthesia." },
  { category: "pre-operation", question: "Can I drink alcohol before hair transplant?", answer: "Avoid alcohol for at least a few days before surgery." },
  { category: "pre-operation", question: "Is hair transplant surgery painful?", answer: "The injections sting briefly. After anaesthesia the scalp is numb." },
  { category: "pre-operation", question: "How many grafts are needed for a full head?", answer: "It depends on the Norwood stage and donor. Many full rebuilds use 3,000–5,000 grafts." },
  { category: "post-operation", question: "How can I sleep after hair transplantation?", answer: "Sleep on your back with your head elevated for the first nights." },
  { category: "post-operation", question: "When can I go back to work?", answer: "Desk work is often possible after a few days. Physical jobs need a longer pause." },
  { category: "post-operation", question: "How often should you wash your hair after surgery?", answer: "Daily gentle washing as shown at the first-wash appointment, using the products in your aftercare kit." },
];

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set");
  }

  await prisma.request.deleteMany();
  await prisma.post.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.faq.deleteMany();
  await prisma.review.deleteMany();
  await prisma.result.deleteMany();
  await prisma.caseStudy.deleteMany();
  await prisma.package.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.admin.deleteMany();

  await prisma.admin.create({
    data: {
      email: email.toLowerCase(),
      name: "Clinic Admin",
      passwordHash: await bcrypt.hash(password, 10),
    },
  });

  await prisma.setting.create({
    data: {
      id: "site",
      name: "Misk Hair Clinics",
      email: "info@Miskhairclinic.com",
      phone: "+216 XX XXX XXX",
      whatsapp: "+216 XX XXX XXX",
      location: "Sousse, Tunisia",
      mapsUrl: "https://maps.google.com/?q=Misk+Clinics+Sousse+Tunisia",
      facebook: "https://facebook.com",
      twitter: "https://x.com",
      instagram: "https://instagram.com",
      youtube: "https://youtube.com",
      linkedin: "https://linkedin.com",
      tiktok: "https://tiktok.com",
    },
  });

  for (const doctor of doctors) {
    await prisma.doctor.create({
      data: {
        ...doctor,
        published: true,
      },
    });
  }

  for (const post of posts) {
    await prisma.post.create({
      data: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        body: post.body,
        image: post.image,
        author: post.author,
        readTime: post.readTime,
        published: true,
        publishedAt: new Date(post.date),
      },
    });
  }

  for (const [i, faq] of faqs.entries()) {
    await prisma.faq.create({
      data: {
        category: faq.category,
        question: faq.question,
        answer: faq.answer,
        sortOrder: i,
        published: true,
      },
    });
  }

  for (const review of reviews) {
    await prisma.review.create({
      data: { ...review, rating: 5, published: true },
    });
  }

  const results = [
    ["http://localhost:3000/images/result-01.jpg", "5100", "Hair Transplant"],
    ["http://localhost:3000/images/result-02.jpg", "5000", "Hair Transplant"],
    ["http://localhost:3000/images/result-03.jpg", "4800", "Hair Transplant"],
    ["http://localhost:3000/images/result-04.jpg", "4800", "Hair Transplant"],
    ["http://localhost:3000/images/result-05.jpg", "4650", "Hair Transplant"],
    ["http://localhost:3000/images/result-06.jpg", "4500", "Hair Transplant"],
    ["http://localhost:3000/images/result-07.jpg", "4250", "Hair Transplant"],
    ["http://localhost:3000/images/result-08.jpg", "4200", "Hair Transplant"],
    ["http://localhost:3000/images/result-09.jpg", "4100", "Hair Transplant"],
    ["http://localhost:3000/images/ba-4000.jpg", "4000", "Hair Transplant"],
    ["http://localhost:3000/images/ba-4500.jpg", "4500", "Hair Transplant"],
    ["http://localhost:3000/images/result-10.jpg", "3900", "Beard Transplantation"],
  ];
  for (const [i, [image, grafts, operationType]] of results.entries()) {
    await prisma.result.create({
      data: {
        image,
        grafts,
        operationType,
        published: true,
        sortOrder: i,
      },
    });
  }

  const cases = [
    ["rhys-stroulger", "Rhys Stroulger", "http://localhost:3000/images/case-rhys.jpg", "3750", "2025"],
    ["mike-majlak", "Mike Majlak", "http://localhost:3000/images/case-mike.jpg", "4200", "2025"],
    ["lewis-miller", "Lewis Miller", "http://localhost:3000/images/case-lewis.jpg", "3750", "05.01.2025"],
    ["johannes-uthaug", "Johannes Uthaug", "http://localhost:3000/images/case-johannes.jpg", "4000", "2025"],
    ["gareth-robertson", "Gareth Robertson", "http://localhost:3000/images/case-gareth.jpg", "4500", "2025"],
    ["clive-vanderwagen", "Clive Vanderwagen", "http://localhost:3000/images/case-clive.jpg", "4100", "2025"],
    ["bryan-courter", "Bryan Courter", "http://localhost:3000/images/case-bryan.jpg", "3800", "2025"],
    ["kevin-guzzetti", "Kevin Guzzetti", "http://localhost:3000/images/case-kevin.jpg", "4300", "2025"],
  ];
  for (const [slug, name, image, grafts, date] of cases) {
    await prisma.caseStudy.create({
      data: {
        slug,
        name,
        image,
        grafts,
        date,
        body: `${name} had a ${grafts}-graft Sapphire FUE plan at Misk Hair Clinics in Sousse.`,
        published: true,
      },
    });
  }

  await prisma.package.createMany({
    data: [
      {
        slug: "gold",
        name: "GOLD",
        price: "£2,390",
        accent: "gold",
        features: [
          "Sapphire FUE (up to agreed grafts)",
          "Hairline design by surgeon",
          "Hotel + private transfer",
          "Medication and aftercare kit",
          "12-month remote follow-up",
        ],
        sortOrder: 1,
        published: true,
      },
      {
        slug: "platinum",
        name: "PLATINUM",
        price: "£3,290",
        accent: "silver",
        features: [
          "Sapphire FUE or DHI",
          "Higher graft range",
          "VIP hotel",
          "PRP session",
          "Translator and aftercare",
        ],
        sortOrder: 2,
        published: true,
      },
      {
        slug: "diamond",
        name: "DIAMOND",
        price: "£5,790",
        accent: "navy",
        features: [
          "Maximum graft plan + DHI option",
          "Extended hotel stay",
          "Priority theatre scheduling",
          "Enhanced aftercare protocol",
          "Personal patient coordinator",
        ],
        sortOrder: 3,
        published: true,
      },
    ],
  });

  await prisma.request.createMany({
    data: [
      {
        name: "James Walker",
        email: "james.walker@example.com",
        phone: "20123456",
        countryCode: "+44",
        message: "Norwood 4, looking at 3500 grafts.",
        status: "new",
        source: "website",
      },
      {
        name: "Karim Ben Ali",
        email: "karim@example.com",
        phone: "98765432",
        countryCode: "+216",
        message: "Beard transplant enquiry.",
        status: "contacted",
        source: "website",
      },
      {
        name: "Sophie Martin",
        email: "sophie.martin@example.com",
        phone: "612345678",
        countryCode: "+33",
        message: "",
        status: "new",
        source: "website",
      },
    ],
  });

  console.log("Seed complete. Admin:", email);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
