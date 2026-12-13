from urllib.request import urlopen,Request
import json,time,os
samples=[
("Plan the launch of a refillable water bottle for commuters on a limited budget.","Plans, events and strategy"),
("Build a tool to help a group of friends keep track of their shared travel expenses.","Apps, software and automation"),
("Write a feature article about the people keeping independent bookshops alive in British towns.","Articles, stories and other writing"),
("I want an app where AI asks me multiple choice questions until my idea is clear enough for a programme of requirements.","Apps, software and automation"),
("I want a website for a vintage motorcycle museum. The main audience is potential visitors.","Websites and landing pages"),
("I need a birthday card for my partner with a short poem about the coast.","Articles, stories and other writing"),
("A mobile app that helps nurses plan night shifts.","Apps, software and automation"),
("I want to design a storage system for a tiny house in the Alps.","Products, spaces and physical design")
]
for prompt,kind in samples:
    start=time.monotonic()
    data={'idea':prompt,'kind':kind,'angle':'a consequential design choice specific to the commissioned work'}
    response=urlopen(Request('http://127.0.0.1:'+os.environ.get('PORT','3000')+'/api/question',data=json.dumps(data).encode(),headers={'Content-Type':'application/json'}))
    print(prompt[:39],round(time.monotonic()-start,1),json.loads(response.read()),flush=True)
