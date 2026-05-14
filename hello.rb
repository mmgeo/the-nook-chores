require 'webrick'

server = WEBrick::HTTPServer.new(Port: 3000)

server.mount_proc '/' do |_req, res|
  res.content_type = 'text/html'
  res.body = '<h1>Hello, World!</h1>'
end

trap('INT') { server.shutdown }
puts "Server running at http://localhost:3000"
server.start
