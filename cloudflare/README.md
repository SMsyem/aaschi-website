# Aaschi on Cloudflare Pages

[www.aaschi.com](https://www.aaschi.com/home) এর মূল সোর্স এই ফোল্ডারে। সাতটি HTML টেমপ্লেট, site.js, site.css ও ক্যাটালগ থেকে build.py প্রকাশযোগ্য ফাইল তৈরি করে। ছবি ও ডেটা আসে [images](../images/) থেকে। লাইভ সাইটে প্রতিটি ছবি ও স্ক্রিপ্ট সাইটের নিজের ডোমেইনে পাওয়া যায়।

    python -m pip install -r cloudflare/requirements.txt
    python cloudflare/build.py

শুধু aaschi-production.zip-এর ফাইলগুলো Cloudflare Pages-এ প্রকাশ করুন। টেমপ্লেট বা পুরোনো Google Sites-এর কোড সরাসরি প্রকাশ করবেন না। নতুন ছবি বদলালে নতুন নাম ব্যবহার করুন, কারণ কিছু ফাইল দীর্ঘদিন ক্যাশে থাকে।

main ব্রাঞ্চে cloudflare/, images/, sitemap.xml বা .github/workflows/pages.yml বদলালে Publish Aaschi ওয়ার্কফ্লো বিল্ড ও যাচাই করে aaschi-web-live-এ পাঠায়। অ্যাক্সেস কেবল Actions secrets-এ রাখুন। আগের সংস্করণে ফিরতে সংশ্লিষ্ট commit revert করুন।

analytics.js শুধু নির্দিষ্ট পেজ ও মেনুর দৈনিক মোট ভিউ গণনা করে। counts-worker.js বাংলাদেশ সময়ে দিন, নির্দিষ্ট কোড ও সংখ্যা ছাড়া অন্য কোনো তথ্য D1-এ লেখে না। DNT, GPC এবং আগে গণনা বন্ধ করার পছন্দ কার্যকর থাকে। এই হিসাব দিয়ে আলাদা ভিজিটর বা অর্ডারের সংখ্যা বোঝা যায় না।

সেশন রেকর্ডিং, বিজ্ঞাপনের ট্যাগ ও তৃতীয় পক্ষের অ্যানালিটিক্স বাদ দেওয়া হয়েছে। পুরোনো কুকি ও ট্র্যাকিং সেটিংস সরানোর সময় ডেলিভারির ঠিকানা ও ভাষার পছন্দ অক্ষুণ্ণ থাকে। ম্যাপ ও রাস্তার হিসাব ডিভাইসেই চলে।
