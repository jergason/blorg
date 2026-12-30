# Keep the images for unpublished talks out of the public site.
Jekyll::Hooks.register :site, :post_read do |site|
  site.posts.docs.each do |post|
    next unless post.data["layout"] == "talk"

    dir = File.join("_slides", post.data.fetch("slug"))
    Dir.glob("*.webp", base: site.in_source_dir(dir)).each do |file|
      site.static_files << Jekyll::StaticFile.new(site, site.source, dir, file)
    end
  end
end
