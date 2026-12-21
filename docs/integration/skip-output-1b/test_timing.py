"""Synthetic exports. No campaign or account data required."""
from io import StringIO
import json
import unittest
from timing import summary


class Timing(unittest.TestCase):
    def test_legacy(self):
        data = summary(StringIO("""[00:00] [ai-call] task "jumpForward": request to private
{"reasoning":false}
[00:00] [ai-call] task "jumpForward": private answered in 12.5s.
{"firstByteMs":1000,"outputTokens":512}
[00:00] [ai] Task "jumpForward" attempt 1 REJECTED: no complete parseable JSON
{"rawResponse":"private"}
[00:00] [ai-call] task "jumpForward": private answered in 7.5s.
{"firstByteMs":2000,"outputTokens":256}
[00:00] [ai] Task "jumpForward" accepted payload.
{"events":[{"importance":"minor","description":"private"}]}
[00:00] [turn] Time skip phases: synthetic
{"phases":[{"phase":"writing","ms":20000}],"totalMs":25000,"requests":2}
[00:00] [ai-call] task "jumpForward": cancelled
"""))
        self.assertEqual(data['writingPercent'], 80)
        self.assertEqual(data['multipleRequests'], 1)
        self.assertEqual(data['outputTokensMedian'], 384)
        self.assertEqual(data['afterFirstByteMs'], 17000)
        self.assertEqual(data['minorChars'], 7)
        for k in ['unparseable', 'reasoningFlagFalse', 'cancelled']:
            self.assertEqual(data[k], 1)
        self.assertNotIn('private', json.dumps(data))
        self.assertTrue(all(type(v) in (int, float) for v in data.values()))

    def test_attempts_take_precedence(self):
        data = summary(StringIO("""[00:00] [ai-call] task "jumpForward": private answered in 3s.
{"firstByteMs":1000,"outputTokens":40}
[00:00] [turn] Time skip AI attempt timing.
{"elapsedMs":3050,"firstByteMs":1050,"thinkingTokens":0,"outputTokens":48}
[00:00] [turn] Time skip AI attempt timing.
{"elapsedMs":200,"firstByteMs":300}
[00:00] [turn] Time skip phases: missing metadata
incomplete
"""))
        self.assertEqual(data['phaseReports'], 0)
        self.assertEqual(data['timedAttempts'], 2)
        self.assertEqual(data['legacyAnswers'], 1)
        self.assertEqual(data['outputTokensMedian'], 48)
        self.assertEqual(data['thinkingTokensMedian'], 0)
        self.assertEqual(data['firstByteSamples'], 1)
        self.assertEqual(data['afterFirstByteMs'], 2000)


if __name__ == '__main__':
    unittest.main()
