import Link from "next/link";
import Image from "next/image";
import { getNewsArticles } from "@/lib/queries/news";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import { formatDate } from "@/lib/utils";

export default async function NewsPreview() {
  const articles = await getNewsArticles(3);

  return (
    <section className="py-24 bg-gray-100" id="nieuws">
      <div className="max-w-7xl mx-auto px-6">
        <AnimateOnScroll className="text-center mb-16">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary mb-3">
            <span className="inline-block w-8 h-0.5 bg-accent rounded" />
            Nieuws
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-primary-dark mb-5">
            Laatste nieuwtjes
          </h2>
          <p className="text-text-light max-w-xl mx-auto leading-relaxed">
            Blijf op de hoogte van alles wat er in en rond het asiel gebeurt.
          </p>
        </AnimateOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {articles.map((article) => (
            <AnimateOnScroll key={article.id}>
              <Link
                href={`/nieuws/${article.slug}`}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:-translate-y-1.5 hover:shadow-lg transition-all block"
              >
                <div className="aspect-video relative overflow-hidden bg-gray-100">
                  {article.imageUrl ? (
                    <Image
                      src={article.imageUrl}
                      alt={article.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl bg-gradient-to-br from-[#d8f3dc] to-[#b7e4c7]">
                      📰
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <div className="text-xs font-semibold text-accent mb-2.5">
                    {formatDate(article.publishedAt)}
                  </div>
                  <h3 className="font-heading text-lg font-bold text-primary-dark mb-2.5 leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-sm text-text-light leading-relaxed mb-4 line-clamp-3">
                    {article.excerpt}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary group-hover:text-accent group-hover:gap-2.5 transition-all">
                    Lees meer →
                  </span>
                </div>
              </Link>
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
