require 'redmine'

Redmine::Plugin.register :select_to_search do
  name 'Select to Search'
  author 'Shuhei FURUYA'
  description 'Add incremental search to Redmine select boxes'
  version '1.0.0'
  url 'https://github.com/sf-cola/select_to_search'
  author_url 'https://github.com/sf-cola'
end

class SelectToSearchViewListener < Redmine::Hook::ViewListener

  # Adds javascript and stylesheet tags
  def view_layouts_base_html_head(context)
      javascript_include_tag('choices-11.2.3/choices.min.js', :plugin => :select_to_search) +
      javascript_include_tag('select_to_search.js', :plugin => :select_to_search) +
      stylesheet_link_tag('choices-11.2.3/choices.min.css', :plugin => :select_to_search) +
      stylesheet_link_tag('select_to_search.css', :plugin => :select_to_search)
  end
  
end
