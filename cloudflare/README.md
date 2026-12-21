# Aaschi on Cloudflare Pages

[www.aaschi.com](https://www.aaschi.com/home) এর মূল সোর্স এই ফোল্ডারে। সাতটি HTML টেমপ্লেট, site.js, site.css ও ক্যাটালগ থেকে build.py প্রকাশযোগ্য ফাইল তৈরি করে। ছবি ও ডেটা আসে [images](../images/) থেকে। লাইভ সাইটে প্রতিটি ছবি ও স্ক্রিপ্ট সাইটের নিজের ডোমেইনে পাওয়া যায়।

    python -m pip install -r cloudflare/requirements.txt
    python cloudflare/build.py

শুধু aaschi-production.zip-এর ফাইলগুলো Cloudflare Pages-এ প্রকাশ করুন। টেমপ্লেট বা পুরোনো Google Sites-এর কোড সরাসরি প্রকাশ করবেন না। নতুন ছবি বদলালে নতুন নাম ব্যবহার করুন, কারণ কিছু ফাইল দীর্ঘদিন ক্যাশে থাকে।

main ব্রাঞ্চে cloudflare/, images/, sitemap.xml বা .github/workflows/pages.yml বদলালে Publish Aaschi ওয়ার্কফ্লো বিল্ড ও যাচাই করে aaschi-web-live-এ পাঠায়। অ্যাক্সেস কেবল Actions secrets-এ রাখুন। আগের সংস্করণে ফিরতে সংশ্লিষ্ট commit revert করুন।

analytics.js কেবল www.aaschi.com-এ GTM এবং Meta Pixel চালায়। GTM-এ একটিমাত্র GA4 initialization tag রাখুন এবং send_page_view বন্ধ রাখুন। প্রথম ভিউ সাইট পাঠায়। পরবর্তী পেজ পরিবর্তন GA4-এর history measurement ধরে। Lead-এর অর্থ তালিকা ও এলাকা পূরণ করে সাইটে অর্ডারের খসড়া দেখা। Contact-এর অর্থ সরাসরি WhatsApp বা Messenger লিংকে ক্লিক। এগুলো দিয়ে মেসেজ পাঠানো বা অর্ডার নিশ্চিত হওয়া বোঝা যায় না।

Clarity সাইটের কোড থেকে একবার লোড হয়। ফুটার থেকে Clarity বন্ধ করা যায়। কুকি ব্যবহারের জন্য আলাদা পছন্দ আছে। ব্রাউজারের DNT ও GPC সংকেত, সংরক্ষিত প্রত্যাখ্যান এবং অচেনা URL প্যারামিটার থাকলে প্রযোজ্য ট্যাগ বন্ধ থাকে। ঠিকানা, ম্যাপ ও খসড়া মাস্ক করা থাকে। দৈনিক ভিউ গোনার D1 Worker এই বিল্ডে নেই। ডেটাবেসের পুরোনো হিসাব ও বাইরের প্ল্যাটফর্মের সেটিংস আলাদা থাকে।
